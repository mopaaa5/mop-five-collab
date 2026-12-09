const su = (text) => ({ speaker: '苏拙', text })
const lu = (text) => ({ speaker: '陆余年', text })

export const suZhuo = {
  early: [su('山道不通。回村。')],
  offer: [
    lu('那秤砣压着路。前辈，能借个火么？'),
    su('借你一缕剑意。去秤砣跟前，听剑鸣。'),
    su('纹亮时，劈。'),
    su('看准了。')
  ],
  retry: [su('那笔还在。再试。'), su('等纹亮。')],
  afterStrike: [su('借的东西，要还的。')],
  farewell: [su('路开了。回去。')]
}
