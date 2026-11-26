<template>
  <main ref="guideRef" class="product-guide" aria-labelledby="guide-title">
    <header class="guide-hero">
      <h1 id="guide-title" tabindex="-1">海豚雷达AI量化系统</h1>
      <p class="guide-subtitle">产品介绍 · 完整版</p>
    </header>

    <div class="guide-layout">
      <nav class="guide-directory" aria-label="产品说明目录">
        <span class="directory-title">目录</span>
        <button
          v-for="section in sections"
          :key="section.id"
          type="button"
          :class="{ 'directory-link--active': activeSection === section.id }"
          :aria-label="section.label"
          :aria-current="activeSection === section.id ? 'location' : undefined"
          @click="goTo(section.id)"
        >{{ section.shortLabel }}</button>
      </nav>

      <div class="guide-body">

      <section class="guide-intro" aria-label="产品介绍">
        <p>当前A股市场早已告别传统看K线、凭经验炒股的时代。市场轮动极快、骗线繁多、强弱分化严重，单纯依靠普通指标极易被短期波动误导。目前头部机构通用的AI多层量化过滤、周期分层研判、强弱双因子建模、大盘环境仓位匹配体系，是稳定交易的核心逻辑。</p>
        <p>海豚雷达AI量化系统，将机构顶配量化投研体系全面平民化，打造<strong>「大盘定仓、板块定主线、周期定机会、个股定买卖」</strong>的全闭环智能交易辅助系统。不仅能系统自动荐股，更支持<strong>全市场个股、全ETF独立诊断</strong>，适配不同散户的交易习惯。</p>
      </section>

      <section class="guide-section" aria-labelledby="guide-modules">
        <h2 id="guide-modules" tabindex="-1">一、四大核心模块</h2>
        <p>系统顶部搭载机构级分层投研框架，自上而下层层过滤风险、锁定确定性行情，从根源规避散户逆势交易、踩错主线的问题。</p>
        <article v-for="item in modules" :key="item.title" class="module-card">
          <h3>{{ item.title }}</h3>
          <p v-for="paragraph in item.paragraphs" :key="paragraph">{{ paragraph }}</p>
        </article>
      </section>

      <section class="guide-section" aria-labelledby="guide-cycles">
        <h2 id="guide-cycles" tabindex="-1">二、双周期智能荐股</h2>
        <p>系统内置两套独立量化推荐策略，区分小时线短线机会与日线稳健趋势机会，适配不同交易风格用户。</p>
        <article class="cycle-card">
          <h3>1. 小时线盘中短线推荐（动态跟踪）</h3>
          <p class="scan-times">盘中扫描时间：<time>10:30</time>、<time>11:30</time>、<time>14:00</time></p>
          <p>以上三个时段为盘中实时动态量化跟踪，实时捕捉当日资金异动、强弱切换、轮动热点，适合做日内套利、短线波段，抓当日最强资金风口。</p>
          <div class="update-note"><strong>15:00 收盘标的 → 16:30 更新</strong><p>因需等待全天行情定型、数据复盘过滤虚假信号，统一在每日16:30更新输出，保证信号真实有效、无盘中骗线。</p></div>
        </article>
        <article class="cycle-card">
          <h3>2. 日线趋势稳健推荐（收盘定型）</h3>
          <p>每日 <strong><time>16:30</time></strong>，收盘数据固化后输出。</p>
          <p>日线周期更长、稳定性更强、波动噪音最少，过滤盘中所有无效震荡，主打中线趋势稳健行情，适合上班族、稳健风格投资者。</p>
        </article>
      </section>

      <section class="guide-section" aria-labelledby="guide-diagnosis">
        <h2 id="guide-diagnosis" tabindex="-1">三、全市场个股独立诊断</h2>
        <p>本系统支持A股全市场个股、全品类ETF任意点开独立查看。每一只标的页面，都搭载三套独立研判体系：<strong>K线DK多空信号、双维度底层量化指标、大盘联动智能仓位建议</strong>，专门解决用户自有自选股、长期持仓股、随手观察股的买卖判断需求。</p>
        <h3 class="topic-heading">1. K线可视化多空信号</h3>
        <p>所有个股K线走势图上，直接可视化标注官方标准信号：</p>
        <div class="signal-explainer">
          <div><span class="signal-letter signal-letter--d">D</span><div><h4>看多信号</h4><p>多层条件全部达标后触发的合规看多机会点。</p></div></div>
          <div><span class="signal-letter signal-letter--k">K</span><div><h4>看空信号</h4><p>趋势走弱、资金衰退后触发的风险离场点。</p></div></div>
        </div>
        <h3 class="topic-heading">2. 双维度底层核心量化指标</h3>
        <p>每只标的K线下方，搭载自研双因子量化指标，精准拆解个股真实状态：</p>
        <dl class="factor-list">
          <div><dt>方向指标</dt><dd>判定当下标的趋势整体向上、还是向下。</dd></div>
          <div><dt>强度指标</dt><dd>判定当下行情是资金发力进攻阶段，还是动能衰竭无力阶段。</dd></div>
        </dl>
        <p>普通软件只看涨跌，我们直接看透：是真涨真发力，还是假涨诱多。</p>
        <h3 class="topic-heading">3. 核心差异化逻辑</h3>
        <aside class="filter-explainer" aria-labelledby="filter-title">
          <h4 id="filter-title">底层指标 ≠ 顶层K线信号</h4>
          <p>这是本产品区别于市面所有普通指标软件的核心前沿优势。很多时候，个股下方指标显示方向向上、资金看似发力，但K线上并不会出现D看多信号。</p>
          <p>原因非常简单：系统采用机构多层风控过滤体系，除了个股本身强弱，还会叠加以下维度二次筛查：</p>
          <p><strong>大盘环境、所属板块强弱、整体市场周期、通道趋势结构。</strong></p>
          <p>如果个股单纯技术形态好看，但处于下降通道、弱势冷门板块、大盘环境恶劣，系统会自动屏蔽信号——不给出看多开仓提示。</p>
          <div class="plain-summary"><strong>通俗理解</strong><p>普通软件：指标红就喊买，极易被骗线套牢。</p><p>海豚雷达：个股再好，大势和板块不允许，坚决不给信号。只做高概率确定性行情，不做单一技术假象行情。</p></div>
        </aside>
        <h3 class="topic-heading">4. 大盘联动智能仓位建议</h3>
        <p>每一只个股页面底部，都会根据当日上证指数整体环境，给出专属仓位参考：</p>
        <p><strong>满仓、半仓、轻仓、空仓 / 清仓。</strong></p>
        <ul class="guide-list"><li>个股有机会，大环境不好，建议轻仓或不做。</li><li>个股微调修复，大环境强势，允许持仓博弈。</li></ul>
        <p>彻底解决散户不会根据大盘控仓、不懂量力而行的痛点。</p>
      </section>

      <section class="guide-section" aria-labelledby="guide-signals">
        <h2 id="guide-signals" tabindex="-1">四、DK标准化信号体系</h2>
        <p>规则透明、可复盘、无马后炮。</p>
        <article class="rule-card"><h3><span class="signal-letter signal-letter--d">D</span>看多 · 入场参考</h3><p>大盘环境合格 + 板块强势 + 个股趋势向上 + 资金强度达标，多重共振才触发入场参考。</p></article>
        <article class="rule-card"><h3><span class="signal-letter signal-letter--k">K</span>看空 · 风险提示</h3><p>动能衰退、趋势拐头、资金离场，及时提示止盈止损、规避回撤。</p></article>
        <p class="signal-footnote">所有信号AI全自动运算、无人工干预、无主观修改、全程可复盘。</p>
      </section>

      <section class="guide-section" aria-labelledby="guide-value">
        <h2 id="guide-value" tabindex="-1">五、产品核心价值</h2>
        <dl class="value-list"><div v-for="value in values" :key="value.title"><dt>{{ value.title }}</dt><dd>{{ value.description }}</dd></div></dl>
        <p class="guide-closing">用机构级的严谨筛选，做普通人的稳健交易，让每一次持仓、每一次买卖，都有数据依据、有体系支撑、有风控保障。</p>
      </section>

      <aside class="risk-note"><h2>温馨提示</h2><p>本产品为量化投研辅助工具，所有信号与仓位建议仅为数据分析参考，不构成任何投资建议，市场有风险，投资需谨慎。</p></aside>
      </div>
    </div>
    <button type="button" class="back-to-top" aria-label="回到顶部" title="回到顶部" @click="goTo('guide-title')">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M5 4h14M12 20V8m-6 6 6-6 6 6" />
      </svg>
    </button>
  </main>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, onActivated, onDeactivated } from 'vue'

const guideRef = ref(null)
const activeSection = ref('guide-title')
const sections = [
  { id: 'guide-title', label: '产品介绍', shortLabel: '产品介绍' },
  { id: 'guide-modules', label: '四大核心模块', shortLabel: '核心模块' },
  { id: 'guide-cycles', label: '双周期智能荐股', shortLabel: '双周期荐股' },
  { id: 'guide-diagnosis', label: '个股独立诊断', shortLabel: '个股诊断' },
  { id: 'guide-signals', label: 'DK信号体系', shortLabel: 'DK信号体系' },
  { id: 'guide-value', label: '产品核心价值', shortLabel: '核心价值' },
]
const modules = [
  { title: '1. 大盘环境研判（全局仓位基准）', paragraphs: [
    '量化实时解析上证指数整体强弱环境，精准定义当前市场属于：重仓、轻仓、观望、清仓模式。',
    '所有个股仓位建议，全部同步跟随大盘真实环境联动判定，做到大势好敢赚、大势差敢控，彻底解决散户牛市轻仓、熊市满仓的致命问题。',
  ] },
  { title: '2. 板块强度筛选（锁定市场主线）', paragraphs: [
    '采用日线级AI强度模型，每日筛选市场9大最强主流赛道，精准锁定市场资金核心聚集地。',
    '先定强势板块、再选个股，从源头规避弱势阴跌赛道，杜绝“个股看着涨、板块在跌、涨一日跌三日”的弱势假机会。',
  ] },
  { title: '3. 个股小时线动态轮动', paragraphs: [
    '小时线高频量化实时扫描，只筛选上升通道、资金持续发力的强势标的，盘中多时段更新优质个股池，捕捉短线轮动确定性机会。',
  ] },
  { title: '4. ETF周期跟踪', paragraphs: [
    '同步覆盖全市场主流ETF标的，小时线实时强弱排名，适配稳健型低风险波段交易需求。',
  ] },
]
const values = [
  { title: '有推荐可跟', description: '小时线抓短线轮动、日线抓中线趋势，双策略全覆盖。' },
  { title: '有个股可查', description: '全市场股票、ETF随便看，专治自己手中持仓不会判断的问题。' },
  { title: '有真假可辨', description: '底层指标看状态，顶层信号看确定性，过滤90%假突破骗线。' },
  { title: '有仓位可依', description: '大盘联动智能控仓，大势差不硬做，大势好不踏空。' },
  { title: '有体系可依', description: '完全复刻机构AI多层量化投研逻辑，告别散户情绪化、凭感觉交易。' },
]
function goTo(id) {
  const target = guideRef.value?.querySelector(`#${id}`)
  const scrollTarget = id === 'guide-title' ? guideRef.value?.closest('.home') : target
  scrollTarget?.scrollIntoView({ block: 'start', behavior: 'instant' })
  target?.focus({ preventScroll: true })
  activeSection.value = id
}

let scrollFrame = 0
let listening = false

function updateActiveSection() {
  scrollFrame = 0
  const guide = guideRef.value
  if (!guide) return
  const menuBottom = guide.closest('.home')?.querySelector('.market-tabs')?.getBoundingClientRect().bottom ?? 48
  let current = sections[0].id
  for (const section of sections) {
    const heading = guide.querySelector(`#${section.id}`)
    if (heading && heading.getBoundingClientRect().top <= menuBottom + 25) current = section.id
  }
  // The final heading may not reach the top when the article ends in a tall viewport.
  const bounds = guide.getBoundingClientRect()
  if (bounds.top < 0 && bounds.bottom <= window.innerHeight + 2) current = sections.at(-1).id
  activeSection.value = current
}

function scheduleScrollUpdate() {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(updateActiveSection)
}

function startScrollTracking() {
  if (listening) return
  listening = true
  // Capture scrolls from the app container as well as the document.
  document.addEventListener('scroll', scheduleScrollUpdate, { capture: true, passive: true })
  window.addEventListener('resize', scheduleScrollUpdate)
  scheduleScrollUpdate()
}

function stopScrollTracking() {
  document.removeEventListener('scroll', scheduleScrollUpdate, true)
  window.removeEventListener('resize', scheduleScrollUpdate)
  cancelAnimationFrame(scrollFrame)
  scrollFrame = 0
  listening = false
}

onMounted(startScrollTracking)
onActivated(startScrollTracking)
onDeactivated(stopScrollTracking)
onBeforeUnmount(stopScrollTracking)
</script>

<style scoped>
.product-guide {
  color: #333;
  background: #fff;
  font-size: 15px;
  line-height: 1.9;
  overflow-wrap: anywhere;
}
.guide-hero { padding: 26px 20px 20px; border-bottom: 1px solid #eee; }
.guide-hero h1 { font-size: 23px; font-weight: 600; line-height: 1.5; }
.guide-subtitle { margin-top: 6px; color: #888; font-size: 13px; }
.guide-layout { display: grid; grid-template-columns: 96px minmax(0, 1fr); align-items: start; }
.guide-body { min-width: 0; padding: 20px 18px 88px; border-left: 1px solid #eee; }
.guide-directory { position: sticky; top: 64px; max-height: calc(100dvh - 80px); overflow-y: auto; padding: 12px 0; }
.directory-title { display: block; padding: 0 12px 8px; color: #999; font-size: 12px; }
.guide-directory button { display: block; width: 100%; min-height: 44px; padding: 10px 10px 10px 12px; border: 0; border-left: 2px solid transparent; background: transparent; color: #777; font: inherit; font-size: 12px; line-height: 1.6; text-align: left; cursor: pointer; }
.guide-directory .directory-link--active { border-left-color: #815d34; color: #815d34; background: #f8f6f2; font-weight: 600; }
.product-guide p + p { margin-top: 12px; }
.product-guide strong { color: #333; font-weight: 600; }
.guide-section { margin-top: 28px; padding-top: 24px; border-top: 1px solid #eee; }
.guide-section > h2 { margin-bottom: 14px; color: #222; font-size: 19px; font-weight: 600; line-height: 1.6; }
.product-guide [id] { scroll-margin-top: 72px; }
.module-card, .cycle-card, .rule-card { margin-top: 20px; }
.product-guide h3 { margin-bottom: 8px; color: #333; font-size: 15px; font-weight: 600; line-height: 1.8; }
.scan-times { font-variant-numeric: tabular-nums; }
.update-note { margin-top: 14px; }
.update-note p { margin-top: 6px; }
.topic-heading { margin-top: 22px; }
.signal-explainer { margin: 12px 0; }
.signal-explainer > div { display: flex; align-items: baseline; gap: 8px; }
.signal-explainer > div + div { margin-top: 12px; }
.signal-letter { font-size: 15px; font-weight: 600; }
.signal-letter--d { color: #b3453e; }
.signal-letter--k { color: #28745d; }
.signal-explainer h4 { display: inline; font-size: 15px; font-weight: 600; }
.signal-explainer p { margin-top: 2px; }
.factor-list { margin: 12px 0; }
.factor-list > div + div { margin-top: 12px; }
.factor-list dt, .value-list dt { font-weight: 600; }
.filter-explainer h4 { margin-bottom: 10px; font-size: 15px; font-weight: 600; }
.plain-summary { margin-top: 16px; }
.plain-summary p { margin-top: 8px; }
.guide-list { padding-left: 20px; margin: 12px 0; }
.guide-list li + li { margin-top: 8px; }
.rule-card h3 { display: flex; align-items: baseline; gap: 8px; }
.signal-footnote { margin-top: 16px; }
.value-list > div + div { margin-top: 16px; }
.value-list dt { margin-bottom: 4px; }
.guide-closing { margin-top: 22px; }
.risk-note { margin-top: 28px; padding-top: 18px; border-top: 1px solid #eee; color: #777; font-size: 13px; }
.risk-note h2 { margin-bottom: 6px; font-size: 13px; font-weight: 600; }
.back-to-top { position: fixed; right: max(16px, env(safe-area-inset-right), calc((100vw - 450px) / 2 + 16px)); bottom: max(20px, env(safe-area-inset-bottom)); z-index: 25; display: grid; place-items: center; width: 42px; height: 42px; padding: 0; border: 1px solid #e4e0da; border-radius: 50%; background: #fff; color: #815d34; box-shadow: 0 2px 10px #0000000d; cursor: pointer; }
.product-guide button:focus-visible { outline: 2px solid #815d34; outline-offset: -3px; }
@media (max-width: 350px) {
  .guide-hero { padding-left: 16px; padding-right: 16px; }
  .guide-layout { grid-template-columns: 86px minmax(0, 1fr); }
  .guide-body { padding-left: 14px; padding-right: 14px; }
  .guide-directory button { padding-left: 10px; padding-right: 6px; }
  .guide-hero h1 { font-size: 21px; }
}
</style>
