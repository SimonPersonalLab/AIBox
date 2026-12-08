import {
  studioGlassSculptureUrl, tutorOrbUrl, knowledgeFolioUrl, semanticLensUrl,
} from "./assets";

export const courseMarkup = `
<svg class="icon-defs" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <symbol id="rag-course-i-blueprint" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 8h8v8H8zm-5 4h5m8 0h5M12 3v5m0 8v5"/></symbol>
    <symbol id="rag-course-i-book" viewBox="0 0 24 24"><path d="M4 18a2 2 0 0 1 2-2h13V4H6a2 2 0 0 0-2 2v12Zm0 0a2 2 0 0 0 2 2h13m-1-4v4M8 8h7m-7 4h5"/></symbol>
    <symbol id="rag-course-i-orbit" viewBox="0 0 24 24"><ellipse cx="12" cy="12" rx="9" ry="4.8" transform="rotate(-32 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="4.8" transform="rotate(32 12 12)"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/></symbol>
    <symbol id="rag-course-i-focus" viewBox="0 0 24 24"><path d="M9 3H5a2 2 0 0 0-2 2v4m12-6h4a2 2 0 0 1 2 2v4m0 6v4a2 2 0 0 1-2 2h-4m-6 0H5a2 2 0 0 1-2-2v-4"/><circle cx="12" cy="12" r="3"/></symbol>
    <symbol id="rag-course-i-layout" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M13 5v14m-6-7h2m8 0h1"/></symbol>
    <symbol id="rag-course-i-grip" viewBox="0 0 16 60"><path d="M8 3v9m0 36v9" opacity=".5"/><rect x="4.5" y="16" width="7" height="28" rx="3.5"/><path d="M8 24h0m0 6h0m0 6h0" stroke-width="1.5"/></symbol>
    <symbol id="rag-course-i-ask" viewBox="0 0 24 24"><path d="M9 8a3 3 0 1 1 4.4 2.7c-.9.5-1.4 1.1-1.4 2.3m0 3.6h.01"/><path d="M20.4 12a8.4 8.4 0 1 1-8.4-8.4 8.4 8.4 0 0 1 8.4 8.4Z"/></symbol>
    <symbol id="rag-course-i-chevron" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></symbol>
    <symbol id="rag-course-i-arrow" viewBox="0 0 24 24"><path d="M4 12h15m-6-6 6 6-6 6"/></symbol>
    <symbol id="rag-course-i-send" viewBox="0 0 24 24"><path d="M12 19V5m-6 6 6-6 6 6"/></symbol>
    <symbol id="rag-course-i-jump" viewBox="0 0 24 24"><path d="M6 6h12v12M18 6 6 18"/></symbol>
    <symbol id="rag-course-i-echo" viewBox="0 0 24 24"><circle cx="6" cy="12" r="2.1"/><path d="M11 9h8m-8 6h6"/></symbol>
    <symbol id="rag-course-i-model" viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 3v3m6-3v3m-6 12v3m6-3v3M3 9h3m-3 6h3m12-6h3m-3 6h3m-11-5h2l2 2v2h-4z"/></symbol>
    <symbol id="rag-course-i-stack" viewBox="0 0 24 24"><path d="m3 8 9-4.5L21 8l-9 4.5L3 8Zm0 4.5 9 4.5 9-4.5M3 17l9 4.5 9-4.5"/></symbol>
    <symbol id="rag-course-i-alert" viewBox="0 0 24 24"><path d="M10.4 4.8a1.8 1.8 0 0 1 3.2 0l7.1 12.1a1.8 1.8 0 0 1-1.6 2.7H4.9a1.8 1.8 0 0 1-1.6-2.7l7.1-12.1Z"/><path d="M12 9v4m0 3.2h.01"/></symbol>
    <symbol id="rag-course-i-check" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m8 12 2.6 2.6L16 9.2"/></symbol>
    <symbol id="rag-course-i-cut" viewBox="0 0 24 24"><circle cx="6" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><path d="m8 8 4 4 7 7M8 16l4-4 7-7m-1 6h3m-3 2h3"/></symbol>
    <symbol id="rag-course-i-vector" viewBox="0 0 24 24"><circle cx="5" cy="18" r="1.7"/><circle cx="18.5" cy="6" r="1.7"/><circle cx="13.7" cy="16.5" r="1.7"/><path d="m6.4 16.9 10.8-9.8m-10.5 10.7 5.3-.9m2.4-2 3.3-7.4"/></symbol>
    <symbol id="rag-course-i-retrieve" viewBox="0 0 24 24"><path d="M3 5h18l-6 7.5v5.3l-6 2v-7.3L3 5Z"/><path d="M8.5 8h7"/></symbol>
    <symbol id="rag-course-i-inject" viewBox="0 0 24 24"><path d="M3 8h7m-7 4h7m-7 4h7m3-12h5a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3h-5m2-12 4 4-4 4m4-4H9"/></symbol>
    <symbol id="rag-course-i-play" viewBox="0 0 24 24"><path d="M4.3 9A8.2 8.2 0 1 1 4 14m.3-5V4m0 5h5"/><path d="m10 8.6 5.3 3.4-5.3 3.4V8.6Z"/></symbol>
    <symbol id="rag-course-i-option" viewBox="0 0 24 24"><circle cx="12" cy="12" r="7.7"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/></symbol>
    <symbol id="rag-course-i-input" viewBox="0 0 24 24"><path d="M13 4h6a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6m-4-12 4 4-4 4m4-4H3"/></symbol>
    <symbol id="rag-course-i-output" viewBox="0 0 24 24"><path d="M11 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h6m6-12 4 4-4 4m4-4H10"/></symbol>
    <symbol id="rag-course-i-close" viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></symbol>
  </defs>
</svg>
<div class="sky" aria-hidden="true"></div>
<svg class="grain" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
  <filter id="rag-course-optical-grain"><feTurbulence type="fractalNoise" baseFrequency=".82" numOctaves="3" stitchTiles="stitch"/></filter>
  <rect width="100%" height="100%" filter="url(#rag-course-optical-grain)"/>
</svg>

<div class="app" id="rag-course-studio" data-stage="0">
  <section class="course" id="course-lab" aria-labelledby="course-title" tabindex="-1">
    <header class="course-header">
      <div class="course-intro">
        <div class="heading-line">
          <h1 id="course-title">知识库</h1>
          <div class="liquid mode-switch" id="mode-switch" role="tablist" aria-label="课程与实验">
            <button id="mode-course" type="button" role="tab" data-value="course" aria-selected="true" aria-controls="workspace">课程</button>
            <button id="mode-experiment" type="button" role="tab" data-value="experiment" aria-selected="false" tabindex="-1">实验</button>
          </div>
        </div>
        <p class="course-sub"><svg class="icon" aria-hidden="true"><use href="#rag-course-i-orbit"/></svg>RAG · 检索增强生成</p>
      </div>
      <div class="liquid stage-dock" id="stage-dock" role="tablist" aria-label="学习阶段">
        <button id="tab-0" type="button" role="tab" data-value="0" aria-selected="true" aria-controls="stage-0"><span class="step-num">01</span>启发认知</button>
        <button id="tab-1" type="button" role="tab" data-value="1" aria-selected="false" aria-controls="stage-1" tabindex="-1"><span class="step-num">02</span>透视黑盒</button>
        <button id="tab-2" type="button" role="tab" data-value="2" aria-selected="false" aria-controls="stage-2" tabindex="-1"><span class="step-num">03</span>亲手调参</button>
        <button id="tab-3" type="button" role="tab" data-value="3" aria-selected="false" aria-controls="stage-3" tabindex="-1"><span class="step-num">04</span>蓝图交棒</button>
      </div>
    </header>

    <div class="focus-line" id="course-focus">
      <span class="focus-chip"><svg class="icon" aria-hidden="true"><use href="#rag-course-i-focus"/></svg><span class="focus-caption">当前重心</span><span aria-hidden="true">·</span><span id="focus-value">对话启发</span></span>
      <span class="split-readout" aria-hidden="true"><svg class="icon"><use href="#rag-course-i-layout"/></svg><span id="split-value">54 : 46</span></span>
      <button class="compact-jump" type="button" data-course-jump="sandbox-panel">查看沙盘<span class="icon-tray" aria-hidden="true"><svg class="icon"><use href="#rag-course-i-jump"/></svg></span></button>
    </div>

    <div class="workspace" id="workspace" role="tabpanel" aria-labelledby="mode-course">
      <section class="panel tutor-panel" id="tutor-panel" tabindex="-1" aria-labelledby="tutor-heading" data-phase="idle">
        <div class="studio-decoration" aria-hidden="true">
          <img src="${studioGlassSculptureUrl}" alt="">
          <div class="studio-particles">
            <i style="--x:18%;--y:57%;--t:9s;--delay:-3s"></i><i style="--x:34%;--y:23%;--p:5px;--delay:-1s"></i><i style="--x:42%;--y:71%;--t:7s;--delay:-4s"></i>
            <i style="--x:53%;--y:17%;--t:11s;--delay:-5s"></i><i style="--x:68%;--y:66%;--p:5px;--delay:-2s"></i><i style="--x:81%;--y:36%;--t:10s;--delay:-4s"></i>
            <i style="--x:88%;--y:57%;--p:3px;--delay:-6s"></i><i style="--x:28%;--y:76%;--p:3px;--t:12s;--delay:-3s"></i>
          </div>
        </div>
        <header class="pane-head">
          <div class="pane-name"><span class="orb-avatar" aria-hidden="true"><img class="orb-image" src="${tutorOrbUrl}" alt=""></span><h2 id="tutor-heading">AI 导师</h2></div>
          <span class="live-state" id="tutor-state" data-phase="idle"><span class="live-dot" aria-hidden="true"></span><span id="tutor-state-text">待命</span></span>
        </header>
        <div class="pane-scroll messages" id="tutor-scroll" role="region" aria-label="对话记录" tabindex="0"></div>
        <p class="sr-only" id="tutor-announcer" aria-live="polite"></p>
        <div class="composer">
          <div class="quick-asks" id="quick-asks" aria-label="快捷追问"></div>
          <form id="ask-form" aria-label="向 AI 导师提问">
            <div class="input-shell">
              <textarea id="ask-text" rows="1" maxlength="450" aria-label="向 AI 导师追问" placeholder="随时向 AI 导师追问，或说说你的判断…" spellcheck="false"></textarea>
              <button class="send-button" type="submit" aria-label="发送提问"><svg class="icon" aria-hidden="true"><use href="#rag-course-i-send"/></svg></button>
            </div>
          </form>
        </div>
      </section>

      <div class="splitter" id="splitter" role="separator" tabindex="0" aria-label="调整导师与沙盘宽度" aria-orientation="vertical" aria-controls="tutor-panel sandbox-panel" aria-valuemin="25" aria-valuemax="72" aria-valuenow="54">
        <svg class="icon" aria-hidden="true"><use href="#rag-course-i-grip"/></svg>
      </div>

      <section class="panel sandbox-panel" id="sandbox-panel" tabindex="-1" aria-labelledby="sandbox-heading">
        <header class="pane-head">
          <div class="pane-name"><span class="pane-icon"><svg class="icon" aria-hidden="true"><use href="#rag-course-i-orbit"/></svg></span><h2 id="sandbox-heading">RAG 认知沙盘</h2></div>
          <div class="pane-actions">
            <button class="compact-jump" type="button" data-course-jump="tutor-panel" id="mentor-jump">导师点评<span class="icon-tray" aria-hidden="true"><svg class="icon"><use href="#rag-course-i-jump"/></svg></span></button>
            <button class="soft-button materials-button" id="open-book" type="button" aria-label="打开课程资料，2026 春季修订校园手册"><svg class="icon" aria-hidden="true"><use href="#rag-course-i-book"/></svg>课程资料</button>
          </div>
        </header>
        <div class="pane-scroll sandbox-scroll" id="sandbox-scroll" role="region" aria-label="沙盘内容" tabindex="0">
          <span class="annotation-tag" id="annotation-tag" aria-hidden="true" hidden>导师圈注 · 关键点</span>
          <div class="sandbox-status">
            <div class="sandbox-process" id="sandbox-process"></div>
            <span class="annotation-dock" id="annotation-dock" aria-hidden="true">导师圈注 · 关键点</span>
          </div>

          <section class="stage-view" id="stage-0" role="tabpanel" aria-labelledby="tab-0">
            <div class="sandbox-question">
              <h3><span>期末周图书馆周六几点闭馆？</span><span>可以通宵自习吗？</span></h3>
            </div>
            <div class="liquid compare-switch" id="compare-switch" role="radiogroup" aria-label="回答方式">
              <button type="button" role="radio" data-value="plain" aria-checked="true"><svg class="icon" aria-hidden="true"><use href="#rag-course-i-model"/></svg>纯模型（无知识库）</button>
              <button type="button" role="radio" data-value="grounded" aria-checked="false" tabindex="-1"><svg class="icon" aria-hidden="true"><use href="#rag-course-i-stack"/></svg>挂载知识库（RAG）</button>
            </div>
            <section class="answer-result" id="compare-result" data-tone="warm" aria-labelledby="compare-result-heading">
              <header class="result-head">
                <h3 class="section-label" id="compare-result-heading">实时生成结果</h3>
                <span class="result-tag" id="compare-tag"><svg class="icon" aria-hidden="true"><use href="#rag-course-i-alert"/></svg><span>私有知识幻觉</span></span>
              </header>
              <div class="answer compare-answer" id="compare-answer"></div>
              <dl class="decision-strip" id="decision-plain" aria-label="无知识库时的模型决策机制">
                <div class="decision-item"><dt>知识来源</dt><dd><strong id="plain-pretraining">仅靠预训练世界知识</strong></dd></div>
                <div class="decision-item"><dt>本校私有手册</dt><dd>未覆盖（搜不到）</dd></div>
                <div class="decision-item"><dt>结果</dt><dd>凭常识外推，产生幻觉</dd></div>
              </dl>
              <dl class="decision-strip" id="decision-grounded" aria-label="挂载知识库时的模型决策机制" hidden>
                <div class="decision-item"><dt>知识来源</dt><dd>检索《2026 校园手册》片段 B</dd></div>
                <div class="decision-item"><dt>事实依据</dt><dd>覆盖闭馆与通宵预约</dd></div>
                <div class="decision-item"><dt>结果</dt><dd><strong>有据可依</strong>，附出处 [1]</dd></div>
              </dl>
            </section>
            <section class="source-card" id="compare-source" aria-labelledby="source-heading">
              <div class="source-head">
                <div class="source-id">
                  <span class="folio-wrap" aria-hidden="true">
                    <img src="${knowledgeFolioUrl}" alt="">
                    <span class="folio-particles"><i style="--x:18%;--y:27%;--t:4s"></i><i style="--x:73%;--y:12%;--t:5s;--delay:-2s"></i><i style="--x:87%;--y:61%;--t:6s;--delay:-4s"></i></span>
                  </span>
                  <div><strong id="source-heading">校园教务与图书馆服务手册</strong><span>2026 春季修订 · 片段 B</span></div>
                </div>
                <span class="source-state" id="source-state">知识槽未挂载</span>
              </div>
              <blockquote class="source-quote"><span class="source-sentence" data-evidence="B">第 17–18 期末复习周期间，主馆每日延长闭馆至 <b id="source-closing">23:30</b>（含周六、周日）；</span><span class="source-sentence" data-evidence="B">三楼东区「灯塔自习室」同步开启 <b>24 小时通宵</b>模式，需刷校园一卡通并在 <b id="source-booking">22:00 前完成线上预约</b>。</span></blockquote>
            </section>
            <section class="comparison-lesson" aria-labelledby="comparison-lesson-heading">
              <header class="lesson-heading"><h3 id="comparison-lesson-heading">为什么需要知识库？</h3><span>一分钟看懂差异</span></header>
              <div class="compare-lesson-grid">
                <section class="compare-side" data-branch="plain">
                  <h4>没有知识库</h4>
                  <p>靠预训练知道的公开知识，或联网查公开资料。私有校规搜不到时，模型可能说不知道，也可能按常识猜。</p>
                </section>
                <section class="compare-side" data-branch="grounded">
                  <h4>挂载知识库（RAG）</h4>
                  <p>无需重训。先检索相关校规，再带着原文依据作答。点答复里的 [1] 核对出处。</p>
                </section>
              </div>
            </section>
          </section>

          <section class="stage-view" id="stage-1" role="tabpanel" aria-labelledby="tab-1" hidden>
            <div class="scene-title">
              <h3>RAG 透明光学流水线</h3>
              <button class="soft-button" id="replay-flow" type="button"><span class="icon-tray" aria-hidden="true"><svg class="icon"><use href="#rag-course-i-play"/></svg></span>重放检索光流</button>
            </div>
            <div class="pipeline" id="pipeline" role="group" aria-label="检索流程节点">
              <button class="pipeline-node" type="button" data-node="0" aria-pressed="true" aria-controls="inspect-0"><span class="node-top"><svg class="icon" aria-hidden="true"><use href="#rag-course-i-cut"/></svg>01</span><span class="node-name">文档切块</span><span class="pipeline-wire fiber" aria-hidden="true"></span></button>
              <button class="pipeline-node" type="button" data-node="1" aria-pressed="false" aria-controls="inspect-1"><span class="node-top"><svg class="icon" aria-hidden="true"><use href="#rag-course-i-vector"/></svg>02</span><span class="node-name">向量嵌入</span><span class="pipeline-wire fiber" aria-hidden="true"></span></button>
              <button class="pipeline-node" type="button" data-node="2" aria-pressed="false" aria-controls="inspect-2"><span class="node-top"><svg class="icon" aria-hidden="true"><use href="#rag-course-i-retrieve"/></svg>03</span><span class="node-name">语义召回</span><span class="pipeline-wire fiber" aria-hidden="true"></span></button>
              <button class="pipeline-node" type="button" data-node="3" aria-pressed="false" aria-controls="inspect-3"><span class="node-top"><svg class="icon" aria-hidden="true"><use href="#rag-course-i-inject"/></svg>04</span><span class="node-name">注入上下文与生成</span></button>
            </div>
            <div class="inspect" id="inspect-0" data-inspect="0">
              <h3 class="inspect-title">文档切块（Chunking）</h3>
              <p class="scene-description">按规则拆开校园手册，让检索能找到一整条有用的规定。</p>
              <div class="evidence-list">
                <div class="evidence-row" data-evidence="A"><b>片段 A · 日常开放</b><span>周末 20:00 闭馆</span></div>
                <div class="evidence-row" data-evidence="B"><b id="pipeline-chunk-b">片段 B · 期末周特例</b><span>23:30 闭馆，通宵需预约</span></div>
                <div class="evidence-row" data-evidence="C"><b id="pipeline-chunk-c">片段 C · 2024 旧公告</b><span>修缮期间周末 18:00 闭馆，已恢复</span></div>
              </div>
              <section class="node-example" aria-labelledby="chunk-choices-heading">
                <header class="lesson-heading"><h4 id="chunk-choices-heading">切块的三种做法</h4><span>比较送进模型的内容</span></header>
                <div class="liquid chunk-choices" id="chunk-choices" role="radiogroup" aria-labelledby="chunk-choices-heading">
                  <button type="button" role="radio" data-value="whole" aria-checked="true" aria-controls="chunk-whole">为什么不整本全塞？</button>
                  <button type="button" role="radio" data-value="fine" aria-checked="false" aria-controls="chunk-fine" tabindex="-1">切得很碎行不行？</button>
                  <button type="button" role="radio" data-value="balanced" aria-checked="false" aria-controls="chunk-balanced" tabindex="-1">恰到好处的切块</button>
                </div>
                <div class="chunk-case" id="chunk-whole" data-chunk-case="whole">
                  <div>
                    <h5><span id="chunk-whole-risk">整本全塞的风险</span></h5>
                    <p class="scene-description">几十页手册可能超过模型能读的长度。即使放得下，读取更多内容也更费资源，无关条款还会分散对期末规则的注意。</p>
                  </div>
                  <div class="concept-stack" aria-label="整本手册中的干扰内容">
                    <div class="concept-row is-noise"><b>一并送入 · 无关内容</b></div>
                    <div class="concept-labels"><span>宿舍管理</span><span>食堂菜单</span><span>旧修缮通知</span></div>
                    <div class="concept-row is-evidence"><b>真正需要 · 期末周特例</b></div>
                  </div>
                </div>
                <div class="chunk-case" id="chunk-fine" data-chunk-case="fine" hidden>
                  <div>
                    <h5>30 字切块</h5>
                    <p class="scene-description">通宵资格和预约时限被拆成两片。只找回 B3，就可能让人误以为刷卡可直接进去。</p>
                  </div>
                  <div class="concept-stack" aria-label="过碎切块的断口">
                    <div class="concept-row is-evidence"><b>B3</b> 开启 24 小时通宵 · 已召回</div>
                    <div class="cut-caption" id="chunk-break"><svg class="icon" aria-hidden="true"><use href="#rag-course-i-cut"/></svg>切碎断口</div>
                    <div class="concept-row is-noise"><b>B4</b> 22:00 前线上预约 · 未召回</div>
                  </div>
                </div>
                <div class="chunk-case" id="chunk-balanced" data-chunk-case="balanced" hidden>
                  <div>
                    <h5><span id="chunk-overlap">120 字 + 20 字重叠</span></h5>
                    <p class="scene-description">沿语义边界切分，把时间、地点和条件尽量放在同一片。遇到长规则时，把上一片的末尾保留到下一片，承接边界处的意思。</p>
                  </div>
                  <div class="concept-stack" aria-label="相邻切片共同保留边界文字">
                    <div class="concept-row">上一片末尾 · 灯塔自习室通宵开放</div>
                    <div class="concept-row is-evidence"><b>共用边界 · 通宵开放</b></div>
                    <div class="concept-row">下一片开头 · 通宵开放需提前预约</div>
                  </div>
                </div>
              </section>
            </div>
            <div class="inspect" id="inspect-1" data-inspect="1" hidden>
              <h3 class="inspect-title">向量嵌入（Embedding）</h3>
              <p class="scene-description">计算机先把词或句子翻译成一串有坐标意义的数字。这串数字叫向量。在同一个嵌入模型里，意思越接近，向量通常越相似。</p>
              <div class="embedding-grid">
                <section class="vector-examples" aria-labelledby="vector-examples-heading">
                  <header class="lesson-heading"><h4 id="vector-examples-heading">词和句子怎样变成向量</h4></header>
                  <div class="vector-study">
                    <div class="vector-heading"><b id="embedding-neighbors">闭馆与关门 · 相似度 0.96</b></div>
                    <div class="vector-line">
                      <div class="vector-value"><b>「闭馆」</b><code class="vector-coordinates">[0.82, 0.14, 0.76, …]</code></div>
                      <div class="vector-bars" aria-hidden="true"><span style="--value:82%"></span><span style="--value:14%"></span><span style="--value:76%"></span></div>
                    </div>
                    <div class="vector-line">
                      <div class="vector-value"><b>「关门」</b><code class="vector-coordinates">[0.80, 0.16, 0.74, …]</code></div>
                      <div class="vector-bars" aria-hidden="true"><span style="--value:80%"></span><span style="--value:16%"></span><span style="--value:74%"></span></div>
                    </div>
                  </div>
                  <div class="vector-study">
                    <div class="vector-heading"><span>和「闭馆」意思相远</span><b class="far-score">相似度 0.18</b></div>
                    <div class="vector-line">
                      <div class="vector-value"><b>「食堂菜单」</b><code class="vector-coordinates">[0.11, 0.89, 0.18, …]</code></div>
                      <div class="vector-bars" aria-hidden="true"><span style="--value:11%"></span><span style="--value:89%"></span><span style="--value:18%"></span></div>
                    </div>
                  </div>
                  <div class="vector-study">
                    <div class="vector-heading"><b id="embedding-passage">片段 B · 建库时提前嵌入</b></div>
                    <div class="vector-line">
                      <div class="vector-value"><b>23:30 与通宵预约</b><code class="vector-coordinates">[0.91, 0.84, 0.19, …]</code></div>
                      <div class="vector-bars" aria-hidden="true"><span style="--value:91%"></span><span style="--value:84%"></span><span style="--value:19%"></span></div>
                    </div>
                  </div>
                  <p class="vector-note">这里展开前 3 维，相似度由完整向量计算。</p>
                </section>
                <section class="lens-example" aria-labelledby="lens-heading">
                  <header class="lesson-heading"><h4 id="lens-heading">语义距离透镜</h4><span>指向坐标看数字</span></header>
                  <figure class="semantic-plot" aria-label="语义距离图，选择提问或片段查看向量坐标">
                <img class="lens-surface" src="${semanticLensUrl}" alt="">
                <svg class="semantic-fibers" viewBox="0 0 640 230" preserveAspectRatio="none" aria-hidden="true">
                  <defs>
                    <linearGradient id="lens-blue"><stop stop-color="#87bded"/><stop offset="1" stop-color="#5486d0"/></linearGradient>
                    <linearGradient id="lens-jade"><stop stop-color="#559fcc"/><stop offset="1" stop-color="#398f7e"/></linearGradient>
                    <linearGradient id="lens-warm"><stop stop-color="#5293c9"/><stop offset="1" stop-color="#be8a52"/></linearGradient>
                  </defs>
                  <g fill="none" stroke-width="1.5" stroke-linecap="round">
                    <path id="rag-course-lens-link-a" d="M315 128C279 117 248 90 212 77" stroke="url(#lens-blue)" vector-effect="non-scaling-stroke"/>
                    <path id="rag-course-lens-link-b" d="M315 128C335 116 355 100 377 88" stroke="url(#lens-jade)" vector-effect="non-scaling-stroke"/>
                    <path id="rag-course-lens-link-c" d="M315 128C379 136 432 161 505 173" stroke="url(#lens-warm)" vector-effect="non-scaling-stroke"/>
                  </g>
                  <circle class="motion-particle" r="3" fill="#eff9ff" stroke="#619ed9" stroke-width="1"><animateMotion dur="3.9s" begin="-1s" repeatCount="indefinite"><mpath href="#rag-course-lens-link-a"/></animateMotion></circle>
                  <circle class="motion-particle" r="3" fill="#e8fff6" stroke="#64b8a4" stroke-width="1"><animateMotion dur="3.2s" begin="-.5s" repeatCount="indefinite"><mpath href="#rag-course-lens-link-b"/></animateMotion></circle>
                  <circle class="motion-particle" r="3" fill="#fff7e8" stroke="#c8a070" stroke-width="1"><animateMotion dur="4.8s" begin="-2s" repeatCount="indefinite"><mpath href="#rag-course-lens-link-c"/></animateMotion></circle>
                </svg>
                <button class="plot-pin" type="button" data-pin="Q" style="--x:49.22%;--y:55.65%" aria-pressed="false"><span class="plot-dot" aria-hidden="true"></span><span class="plot-label" id="semantic-query">提问</span></button>
                <button class="plot-pin" type="button" data-pin="A" style="--x:33.125%;--y:33.48%" aria-pressed="false"><span class="plot-dot" aria-hidden="true"></span><span class="plot-label" id="semantic-a" data-evidence="A">#A 0.79</span></button>
                <button class="plot-pin" type="button" data-pin="B" style="--x:58.91%;--y:38.26%" aria-pressed="true"><span class="plot-dot" aria-hidden="true"></span><span class="plot-label" id="semantic-b" data-evidence="B">#B 0.94</span></button>
                <button class="plot-pin" type="button" data-pin="C" style="--x:78.91%;--y:75.22%" aria-pressed="false"><span class="plot-dot" aria-hidden="true"></span><span class="plot-label" id="semantic-c" data-evidence="C">#C 0.41</span></button>
                  </figure>
                  <div class="plot-readout" id="plot-readout"><p>片段 B 同时覆盖期末周、周末和通宵安排。</p><code class="vector-coordinates">[0.91, 0.84, 0.19, …]</code></div>
                </section>
              </div>
            </div>
            <div class="inspect" id="inspect-2" data-inspect="2" hidden>
              <h3 class="inspect-title">语义召回（Retrieval）</h3>
              <p class="scene-description">手册的坐标早已存好。有了新问题，才拿它的坐标去向量库寻找最近的片段。</p>
              <div class="retrieval-tracks">
                <section class="retrieval-track" aria-labelledby="offline-heading">
                  <header class="track-heading"><h4 id="offline-heading">离线建库</h4><span>发布或更新手册时</span></header>
                  <div class="track-flow">
                    <div class="track-step"><b>手册切片 A、B、C</b><p>各自保留一条规则</p></div>
                    <span class="fiber" aria-hidden="true"></span>
                    <div class="track-step"><b>同一嵌入模型</b><p>提前把每片变成坐标</p></div>
                    <span class="fiber" aria-hidden="true"></span>
                    <div class="track-step"><b>向量知识库</b><p>保存坐标与原文的对应关系</p></div>
                  </div>
                </section>
                <section class="retrieval-track is-query" aria-labelledby="online-heading">
                  <header class="track-heading"><h4 id="online-heading">在线召回</h4><span id="retrieval-trigger">触发时机：当人类发出提问之后</span></header>
                  <div class="track-flow">
                    <div class="track-step"><b>人类提问</b><p>期末周图书馆周六几点闭馆？可以通宵自习吗？</p></div>
                    <span class="fiber" aria-hidden="true"></span>
                    <div class="track-step"><b>同一嵌入模型</b><p>提问向量 <code class="vector-coordinates" id="query-vector">[0.89, 0.86, 0.21, …]</code></p></div>
                    <span class="fiber" aria-hidden="true"></span>
                    <div class="track-step"><b>库中比较距离</b><p>按相似度排序，取最近的 Top-2</p></div>
                  </div>
                </section>
              </div>
              <ol class="retrieval-list" aria-label="片段召回排行">
                <li class="evidence-row" data-evidence="B"><b id="retrieval-b">#B 0.94 · 召回</b><span>距离最近，同时包含期末周与通宵规则</span></li>
                <li class="evidence-row" data-evidence="A"><b>#A 0.79 · 召回</b><span>距离次近，提供日常开放规则对照</span></li>
                <li class="evidence-row" data-evidence="C"><b>#C 0.41 · 未召回</b><span>距离较远，且是已经失效的修缮公告</span></li>
              </ol>
            </div>
            <div class="inspect" id="inspect-3" data-inspect="3" hidden>
              <h3 class="inspect-title">注入上下文与生成（Augmented Generation）</h3>
              <p class="scene-description">刚找回的证据和用户提问，一起组装成大模型这次读到的上下文。</p>
              <div class="prompt-stack" aria-label="组装后的三段提示词">
                <section class="prompt-piece">
                  <h4>系统约束指令</h4>
                  <p>按适用日期选用条款。回答闭馆、通宵和入场条件，用编号标出支持结论的证据。</p>
                </section>
                <section class="prompt-piece is-evidence">
                  <h4><span id="prompt-recalled">刚召回的 2 条精准片段</span></h4>
                  <div class="prompt-snippets">
                    <p data-evidence="B"><b>[1] B · 期末周特例</b><br>第 17–18 期末复习周期间，主馆每日延长闭馆至 23:30（含周六、周日）；三楼东区「灯塔自习室」同步开启 24 小时通宵模式，需刷校园一卡通并在 <span id="injected-booking">22:00 前完成线上预约</span>。</p>
                    <p data-evidence="A"><b>[2] A · 日常开放</b><br>日常教学周内，主馆周一至周五开放时间为 08:00–22:00；周六及周日开放时间为 08:00–20:00，各阅览室于闭馆前 15 分钟停止入馆。</p>
                  </div>
                </section>
                <section class="prompt-piece is-question">
                  <h4>人类原提问</h4>
                  <p>期末周图书馆周六几点闭馆？可以通宵自习吗？</p>
                </section>
              </div>
              <section class="answer-result prompt-answer" data-tone="jade" aria-labelledby="prompt-answer-heading">
                <h4 class="section-label" id="prompt-answer-heading">带溯源的最终回答</h4>
                <p class="answer">期末周周六主馆 <strong>23:30 闭馆</strong>。灯塔自习室 24 小时开放，须刷校园一卡通并在 <strong>22:00 前线上预约</strong> <button class="citation" id="injection-citation" data-citation="B" type="button" aria-label="查看回答引用的片段 B" aria-pressed="false">[1]</button>。</p>
              </section>
            </div>
          </section>

          <section class="stage-view" id="stage-2" role="tabpanel" aria-labelledby="tab-2" hidden>
            <div class="lab-controls">
              <div class="lab-control">
                <h3 class="lab-label section-label" id="size-label"><svg class="icon" aria-hidden="true"><use href="#rag-course-i-cut"/></svg>切片粒度</h3>
                <div class="liquid" id="size-switch" role="radiogroup" aria-labelledby="size-label">
                  <button type="button" role="radio" data-value="30" aria-checked="false" tabindex="-1">过碎 30 字</button>
                  <button type="button" role="radio" data-value="120" aria-checked="true">适中 120 字</button>
                  <button type="button" role="radio" data-value="300" aria-checked="false" tabindex="-1">过粗 300 字</button>
                </div>
              </div>
              <div class="lab-control">
                <h3 class="lab-label section-label" id="recall-label"><svg class="icon" aria-hidden="true"><use href="#rag-course-i-retrieve"/></svg>召回方式</h3>
                <div class="liquid" id="recall-switch" role="radiogroup" aria-labelledby="recall-label">
                  <button type="button" role="radio" data-value="semantic" aria-checked="true">语义 Top-2</button>
                  <button type="button" role="radio" data-value="keyword" aria-checked="false" tabindex="-1">关键词 Top-1</button>
                  <button type="button" role="radio" data-value="archive" aria-checked="false" tabindex="-1">含旧公告</button>
                </div>
              </div>
            </div>

            <div class="lab-grid">
              <section class="lab-block" id="cut-panel" aria-labelledby="cut-heading">
                <div class="lab-head"><h3 id="cut-heading">原文切片刀口</h3><span id="chunk-count"></span></div>
                <div class="chunks" id="chunks"></div>
                <p class="chunk-note" id="chunk-note"></p>
              </section>
              <section class="lab-block" id="rank-panel" aria-labelledby="rank-heading">
                <div class="lab-head"><h3 id="rank-heading">召回排行</h3><span id="rank-count"></span></div>
                <ol class="rank-list" id="rank-list"></ol>
                <p class="rank-note" id="rank-note"></p>
              </section>
            </div>
            <section class="answer-result" id="lab-result" data-tone="jade" aria-labelledby="lab-answer-heading">
              <header class="result-head"><h3 class="section-label" id="lab-answer-heading">实时生成结果</h3><span class="result-tag" id="lab-tag"></span></header>
              <div class="answer lab-answer" id="lab-answer"></div>
            </section>
          </section>

          <section class="stage-view" id="stage-3" role="tabpanel" aria-labelledby="tab-3" hidden>
            <div id="challenge">
              <div class="challenge-top">
                <div><span class="challenge-label">15 秒诊断</span><h3 class="handoff-title">预约条件去了哪里？</h3></div>
                <div class="timer" id="timer" role="timer" aria-label="还剩 15 秒">
                  <svg viewBox="0 0 52 52" aria-hidden="true"><circle class="timer-track" cx="26" cy="26" r="23"/><circle class="timer-progress" cx="26" cy="26" r="23" pathLength="100"/></svg>
                  <span id="timer-text">15</span>
                </div>
              </div>
              <p class="scene-description">小陈问到了闭馆时间和通宵安排，回答却漏掉「22:00 前线上预约」。找出日志里的断点。</p>
              <div class="trace" id="challenge-trace">
                <div class="lab-head"><h3>检索日志</h3><span>30 字切块 · 语义 Top-2</span></div>
                <div class="trace-row"><span><strong>B2</strong>　主馆每日延长闭馆至 23:30（含周六、周日）。</span><span class="trace-result">已召回</span></div>
                <div class="trace-row"><span><strong>B3</strong>　三楼东区「灯塔自习室」开启 24 小时通宵模式。</span><span class="trace-result">已召回</span></div>
                <div class="trace-row missed"><span><strong>B4</strong>　需刷校园一卡通并在 <span id="trace-booking">22:00 前完成线上预约</span>。</span><span class="trace-result">未召回</span></div>
              </div>
              <div class="diagnosis" id="diagnosis" role="group" aria-label="选择诊断结果">
                <button type="button" data-choice="model" aria-pressed="false"><svg class="icon" aria-hidden="true"><use href="#rag-course-i-option"/></svg><span>模型没有识别「灯塔自习室」这个名称</span></button>
                <button type="button" data-choice="chunk" aria-pressed="false"><svg class="icon" aria-hidden="true"><use href="#rag-course-i-option"/></svg><span>切块过碎，预约条件落在未召回的切片</span></button>
                <button type="button" data-choice="archive" aria-pressed="false"><svg class="icon" aria-hidden="true"><use href="#rag-course-i-option"/></svg><span>检索误用了 2024 年的修缮公告</span></button>
              </div>
              <p class="challenge-feedback" id="challenge-feedback" role="status" hidden></p>
              <div class="timer-expired" id="timer-expired" hidden><span>时间到，仍可提交诊断。</span><button class="soft-button" id="reset-timer" type="button">重新计时</button></div>
            </div>

            <section class="blueprint" id="blueprint" aria-labelledby="blueprint-title" hidden>
              <span class="blueprint-flag"><svg class="icon" aria-hidden="true"><use href="#rag-course-i-check"/></svg>已完成排错</span>
              <h3 class="handoff-title" id="blueprint-title" tabindex="-1">可携带的 RAG 节点蓝图</h3>
              <p class="scene-description">把保留完整证据的参数带进 Agent，接上提问与回答端口。</p>
              <div class="blueprint-board" aria-label="Query 输入经过知识库，输出带溯源回答">
                <div class="graph-node graph-input">
                  <span class="graph-kicker"><svg class="icon" aria-hidden="true"><use href="#rag-course-i-input"/></svg>输入端口</span><h4>Query</h4><span class="port port-out" aria-hidden="true"></span>
                </div>
                <span class="graph-link fiber" aria-hidden="true"></span>
                <div class="graph-node graph-core" id="blueprint-core">
                  <h4>知识库 RAG</h4><span class="graph-config">知识库 · 2026 校园手册</span><span class="graph-config">120 字切块 · 语义 Top-2</span>
                  <span class="port port-in" aria-hidden="true"></span><span class="port port-out" aria-hidden="true"></span>
                </div>
                <span class="graph-link fiber jade" aria-hidden="true"></span>
                <div class="graph-node graph-output">
                  <span class="graph-kicker"><svg class="icon" aria-hidden="true"><use href="#rag-course-i-output"/></svg>输出端口</span><h4>Grounded</h4><span class="graph-config">带溯源回答</span><span class="port port-in" aria-hidden="true"></span>
                </div>
              </div>
              <button class="primary-button" id="enter-lab" type="button"><span>携带配置进入配套实验</span><span class="icon-tray" aria-hidden="true"><svg class="icon"><use href="#rag-course-i-arrow"/></svg></span></button>
            </section>
          </section>
        </div>
      </section>
    </div>

  </section>
</div>

<div class="course-modal-layer" hidden>
<dialog id="book-dialog" aria-modal="true" aria-labelledby="book-title">
  <header class="dialog-head">
    <h2 id="book-title">校园教务与图书馆服务手册</h2>
    <button class="icon-button" type="button" data-close aria-label="关闭课程资料"><svg class="icon" aria-hidden="true"><use href="#rag-course-i-close"/></svg></button>
  </header>
  <p class="scene-description">2026 春季修订</p>
  <div id="book-fragments"></div>
</dialog>
</div>
<svg class="annotation-layer" id="annotation-layer" aria-hidden="true">
  <path class="annotation-guide" pathLength="1"/><path class="annotation-ring" pathLength="1"/>
</svg>
`;
