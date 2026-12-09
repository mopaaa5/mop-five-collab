const luo = (text) => ({ speaker: '罗婆婆', text })
const lu = (text) => ({ speaker: '陆余年', text })

export const grannyLuo = {
  welcome: (count) => [
    luo('碗沿有个缺口。我给你转过去，别碰着嘴。'),
    luo('还瞅着那张汤账呢？七十文，汤又不会少你一口。'),
    luo(`去村边给我拾${count}捆干柴来。湿的可不算，我这老眼看得出。`)
  ],
  gathering: (count) => [luo(`沿村里的路瞧瞧，麻绳扎着的才是干柴。凑够${count}捆，再一趟送来。`)],
  delivery: [
    lu('柴送到了。婆婆，靠灶这捆最干，先烧它。'),
    luo('你倒细心。只是山道封了，挑米的也过不来。去杂货铺问问桂枝，她耳朵尖。')
  ],
  afterDelivery: [luo('桂枝在杂货铺。谁从山上下来，她比那人的鞋底还先知道。')],
  waiting: [luo('锅里留着你的那碗。山路通了，再回来喝。')],
  returning: [
    lu('秤砣裂了。明儿挑米的，可以照旧走山路。'),
    luo('手都冻红了，过来。瞧瞧这碗底下。')
  ],
  last: [luo('这回，汤趁热喝。')]
}
