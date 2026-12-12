import { readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'

const timerModule = fileURLToPath(new URL('../src/deadline.ts', import.meta.url))
const advice = {
  ANY: 'use Link or unknown + narrow',
  IMPLICIT_ANY: 'declare a concrete parameter or narrow unknown',
  UNSAFE_ANY: 'capture an untrusted result as unknown and validate before use',
  DOUBLE_ASSERT: 'narrow the value or validate its shape at runtime',
  TIMER: 'use withDeadline() from src/deadline.ts',
  FLAGS: 'replace parallel session flags with one discriminated state',
  FLOATING_CLOSE: 'await close() or return its promise to the caller',
  PUBLIC_STATUS: 'guard Session operations via #state, not an overridable getter'
}

const opts = {
  target: ts.ScriptTarget.ES2023, module: ts.ModuleKind.NodeNext,
  lib: ['lib.es2023.d.ts','lib.dom.d.ts'], types: [], strict: true,
  allowJs: true, checkJs: true, noEmit: true, allowImportingTsExtensions: true,
  exactOptionalPropertyTypes: true, noUncheckedIndexedAccess: true,
  moduleDetection: ts.ModuleDetectionKind.Force
}

function filesIn(dir) {
  const paths = readdirSync(dir, {recursive:true})
    .filter(f => /\.[cm]?[jt]sx?$/i.test(f) && !/\.d\.[cm]?ts$/i.test(f))
    .map(f => join(dir,f).replaceAll('\\','/')).sort()
  if (!paths.length) throw Error('No JavaScript or TypeScript sources in ' + dir)
  return paths
}

const assertion = n => ts.isAsExpression(n) || ts.isTypeAssertionExpression(n)
function unwrap(node) {
  while (ts.isParenthesizedExpression(node) || ts.isNonNullExpression(node) ||
         ts.isSatisfiesExpression(node)) node = node.expression
  return node
}

function inspect(program, tree) {
  const check = program.getTypeChecker()
  const issues = []
  const seen = new Set()
  const timerOwner = resolve(tree.fileName) === timerModule
  const flags = new Map()
  function add(position, rule, message=advice[rule]) {
    const id = position + ':' + rule
    if (seen.has(id)) return
    seen.add(id)
    const {line,character}=tree.getLineAndCharacterOfPosition(position)
    issues.push({file:tree.fileName,line:line+1,col:character+1,rule,message})
  }
  const report = (node, rule) => add(node.getStart(tree),rule)
  for (const d of program.getSyntacticDiagnostics(tree)) {
    add(d.start, 'SYNTAX', ts.flattenDiagnosticMessageText(d.messageText,' '))
  }
  for (const d of program.getSemanticDiagnostics(tree)) {
    const message = ts.flattenDiagnosticMessageText(d.messageText,' ')
    if (/implicitly.*any/i.test(message)) add(d.start,'IMPLICIT_ANY')
  }

  function keyOf(node, depth=0) {
    if (depth > 8) return
    const n = unwrap(node)
    if (ts.isStringLiteralLike(n)) return n.text
    if (ts.isBinaryExpression(n) && n.operatorToken.kind === ts.SyntaxKind.PlusToken) {
      const left = keyOf(n.left,depth+1), right = keyOf(n.right,depth+1)
      if (left !== undefined && right !== undefined) return left + right
    }
    const t = check.getTypeAtLocation(n)
    if (t.isStringLiteral()) return t.value
    if (ts.isIdentifier(n)) {
      const d = check.getSymbolAtLocation(n)?.valueDeclaration
      if (d && ts.isVariableDeclaration(d) && d.initializer && d.parent.flags & ts.NodeFlags.Const)
        return keyOf(d.initializer,depth+1)
    }
  }
  function builtin(symbol) {
    if (symbol?.name !== 'setTimeout') return false
    return symbol.declarations?.some(d => program.isSourceFileDefaultLibrary(d.getSourceFile()))
  }
  function isTimer(node) {
    if (ts.isIdentifier(node) && node.text === 'setTimeout') {
      if (ts.isPropertyAccessExpression(node.parent) && node.parent.name === node) return false
      if (ts.isShorthandPropertyAssignment(node.parent))
        return builtin(check.getShorthandAssignmentValueSymbol(node.parent))
      return builtin(check.getSymbolAtLocation(node))
    }
    if (ts.isBindingElement(node) && ts.isObjectBindingPattern(node.parent)) {
      const key = node.propertyName ?? node.name
      const name = ts.isComputedPropertyName(key) ? keyOf(key.expression) : key.text
      return name === 'setTimeout' && builtin(check.getTypeAtLocation(node.parent).getProperty(name))
    }
    if (ts.isPropertyAccessExpression(node) || ts.isElementAccessExpression(node)) {
      const key = ts.isPropertyAccessExpression(node) ? node.name.text : keyOf(node.argumentExpression)
      return key === 'setTimeout' && builtin(check.getTypeAtLocation(node.expression).getProperty(key))
    }
    const moduleName = ts.isImportDeclaration(node) || ts.isExportDeclaration(node)
      ? node.moduleSpecifier
      : ts.isCallExpression(node) && (node.expression.kind === ts.SyntaxKind.ImportKeyword ||
         (ts.isIdentifier(node.expression) && node.expression.text === 'require')) ? node.arguments[0] : undefined
    return moduleName && /^(node:)?timers(\/promises)?$/.test(keyOf(moduleName))
  }

  function recordFlag(scope, name, value) {
    if (typeof name !== 'string') return
    const flag = name.replace(/^[#_]+/,'').replace(/^is(?=[A-Z])/,'').toLowerCase()
    if (!/^(connected|configured|triggered|reading|busy|idle|closing|armed|disconnected)$/.test(flag)) return
    const t = check.getNonNullableType(check.getTypeAtLocation(value))
    if (!(t.flags & ts.TypeFlags.BooleanLike)) return
    const group = flags.get(scope) ?? new Set()
    group.add(flag)
    flags.set(scope,group)
  }

  function visit(node) {
    if (ts.isCallExpression(node) && ts.isExpressionStatement(node.parent)) {
      const target = unwrap(node.expression)
      const method = ts.isPropertyAccessExpression(target) ? target.name.text
        : ts.isElementAccessExpression(target) ? keyOf(target.argumentExpression) : undefined
      if ((method === 'close' || method === '#release') &&
          check.getNonNullableType(check.getTypeAtLocation(node)).getProperty('then'))
        report(node, 'FLOATING_CLOSE')
    }
    if (node.kind === ts.SyntaxKind.AnyKeyword) report(node,'ANY')
    if (assertion(node) && assertion(unwrap(node.expression))) report(node,'DOUBLE_ASSERT')
    if (!timerOwner && isTimer(node)) report(node,'TIMER')
    if (ts.isPropertyAccessExpression(node) || ts.isElementAccessExpression(node)) {
      const receiver = unwrap(node.expression)
      const key = ts.isPropertyAccessExpression(node) ? node.name.text : keyOf(node.argumentExpression)
      if (receiver.kind === ts.SyntaxKind.ThisKeyword) {
        const owner = ts.findAncestor(node,ts.isClassLike)
        if (owner?.name?.text === 'Session' && key === 'status') report(node,'PUBLIC_STATUS')
        if (owner && ts.isBinaryExpression(node.parent) && node.parent.left === node &&
            node.parent.operatorToken.kind === ts.SyntaxKind.EqualsToken)
          recordFlag(owner,key,node.parent.right)
      }
    }
    if (ts.isPropertyDeclaration(node) || ts.isPropertyAssignment(node) ||
        ts.isShorthandPropertyAssignment(node) || ts.isPropertySignature(node))
      recordFlag(node.parent,node.name.text,node.initializer ?? node.name)
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name)) {
      const scope=ts.findAncestor(node,n=>ts.isBlock(n)||ts.isSourceFile(n))
      recordFlag(scope,node.name.text,node.name)
    }

    const value = ts.isCallExpression(node) || ts.isNewExpression(node) ||
      ts.isAwaitExpression(node) || ts.isPropertyAccessExpression(node) ||
      ts.isElementAccessExpression(node) ||
      (ts.isIdentifier(node) && !ts.isDeclarationName(node) && ts.isExpressionNode(node) &&
       !(ts.isPropertyAccessExpression(node.parent) && node.parent.name === node))
    if (value && (check.getTypeAtLocation(node).flags & ts.TypeFlags.Any)) {
      const p = node.parent
      const quarantine = (assertion(p) || ts.isVariableDeclaration(p) || ts.isPropertyDeclaration(p)) &&
        p.type?.kind === ts.SyntaxKind.UnknownKeyword
      if (!quarantine) report(node,'UNSAFE_ANY')
    }
    ts.forEachChild(node,visit)
  }
  visit(tree)
  for (const [scope,names] of flags) if (names.size >= 2)
    add(scope.getStart(tree),'FLAGS',advice.FLAGS + ' [' + [...names].join(', ') + ']')
  return issues.sort((a,b) => a.line-b.line || a.col-b.col || a.rule.localeCompare(b.rule))
}

export function checkDirectories(dirs) {
  const groups=dirs.map(dir=>({dir,files:filesIn(dir)}))
  const program = ts.createProgram(groups.flatMap(g=>g.files),opts)
  return groups.map(({dir,files}) => {
    const issues=files.flatMap(name=>inspect(program,program.getSourceFile(name)))
    const code=issues.length ? 1 : 0
    const lines=issues.map(i => i.file+':'+i.line+':'+i.col+' '+i.rule+' -> '+i.message)
    lines.push((code ? 'FAIL ' : 'PASS ') + dir + ' | ' + files.length + ' files | ' + issues.length + ' violations')
    return {dir,files,issues,code,output:lines.join('\n')}
  })
}

if (process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const [result]=checkDirectories([process.argv[2] ?? 'src'])
  console.log(result.output)
  process.exitCode=result.code
}
