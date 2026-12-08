import { nodeCustomUrl, siriOrbUrl } from './assets.js'

export const labMarkup = sandbox => `
<svg class="icon-library" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <symbol id="i-play" viewBox="0 0 24 24"><path d="M8 5.8a.9.9 0 0 1 1.4-.7l10 6.1a.9.9 0 0 1 0 1.6l-10 6.1a.9.9 0 0 1-1.4-.8Z"/></symbol>
    <symbol id="i-plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></symbol>
    <symbol id="i-minus" viewBox="0 0 24 24"><path d="M5 12h14"/></symbol>
    <symbol id="i-close" viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></symbol>
    <symbol id="i-check" viewBox="0 0 24 24"><path d="m5 12 4.5 4.5L19 7"/></symbol>
    <symbol id="i-filter" viewBox="0 0 24 24"><path d="M4 5h16v2l-6.5 7v4.5L10 20v-6L4 7V5Z"/></symbol>
    <symbol id="i-rewrite" viewBox="0 0 24 24"><path d="M13 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-6M9 15l1-4L18 3l3 3-8 8-4 1Z"/></symbol>
    <symbol id="i-shield" viewBox="0 0 24 24"><path d="M12 22c3-1.5 8-4.7 8-10V6l-8-4-8 4v6c0 5.3 5 8.5 8 10Z"/><path d="m8.8 12 2.1 2.1 4.4-4.4"/></symbol>
    <symbol id="i-cite" viewBox="0 0 24 24"><path d="M9 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h4m6-16h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M9 12l2 2 4-4"/></symbol>
    <symbol id="i-focus" viewBox="0 0 24 24"><path d="M8 4H6a2 2 0 0 0-2 2v2m12-4h2a2 2 0 0 1 2 2v2m0 8v2a2 2 0 0 1-2 2h-2M4 16v2a2 2 0 0 0 2 2h2"/><circle cx="12" cy="12" r="3"/></symbol>
    <symbol id="i-layout" viewBox="0 0 24 24"><rect x="3" y="4" width="7" height="7" rx="1.5"/><rect x="14" y="4" width="7" height="7" rx="1.5"/><rect x="6" y="16" width="12" height="4" rx="1.4"/></symbol>
    <symbol id="i-chat" viewBox="0 0 24 24"><path d="M21 11.5a8.4 8.4 0 0 1-8.5 8.3c-1.1 0-2-.2-2.9-.5L4 21l1.4-4.1a8.1 8.1 0 0 1-1.9-5.4 8.7 8.7 0 0 1 17.5 0Z"/><path d="M8.5 10h7m-7 4h4"/></symbol>
    <symbol id="i-book" viewBox="0 0 24 24"><path d="M12 6c-2.4-2-6.7-2.5-9-1v13c2.3-1.5 6.6-1 9 1 2.4-2 6.7-2.5 9-1V5c-2.3-1.5-6.6-1-9 1Zm0 0v13M6 9c1.1-.2 2.3 0 3 .4m6 0c.7-.4 1.9-.6 3-.4"/></symbol>
    <symbol id="i-chevron" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></symbol>
    <symbol id="i-up" viewBox="0 0 24 24"><path d="M12 20V4m-6 6 6-6 6 6"/></symbol>
    <symbol id="i-link" viewBox="0 0 24 24"><path d="m10 8 2-2a4.2 4.2 0 0 1 6 6l-2 2m-2 2-2 2a4.2 4.2 0 0 1-6-6l2-2m1 5 6-6"/></symbol>
    <symbol id="i-break" viewBox="0 0 24 24"><path d="m13 6 1-1a3.5 3.5 0 0 1 5 5l-1 1m-7 7-1 1a3.5 3.5 0 0 1-5-5l1-1M4 4l3 3m13 13-3-3"/></symbol>
    <symbol id="i-spark" viewBox="0 0 24 24"><path d="M12 3c.6 5.7 2.9 8.1 9 9-6.1.9-8.4 3.3-9 9-.6-5.7-2.9-8.1-9-9 6.1-.9 8.4-3.3 9-9Z"/></symbol>
    <symbol id="i-award" viewBox="0 0 24 24"><circle cx="12" cy="9" r="5.5"/><path d="m8.6 13.4-2 7 3-1.4l1.7 2m4.1-7.6 2 7-3-1.4-1.7 2m-3-12 1.5 1.5 3-3"/></symbol>
    <symbol id="i-alert" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v5.2m0 3.3v.2"/></symbol>
    <symbol id="i-hand" viewBox="0 0 24 24"><path d="M8 13V6.5a1.6 1.6 0 0 1 3.2 0V12m0-3.5a1.6 1.6 0 0 1 3.2 0V12m0-2a1.6 1.6 0 0 1 3.2 0v3m0-1.4a1.6 1.6 0 0 1 3.2 0v2.6A6.3 6.3 0 0 1 14.4 21 6.7 6.7 0 0 1 9 18.4l-4.4-4.5A1.6 1.6 0 0 1 7 11.7l1.5 1.6"/></symbol>
    <symbol id="i-sliders" viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"/><path d="M8 4v4m8 2v4m-6 2v4"/></symbol>
  </svg>

  <section class="workbench" id="workbench" aria-labelledby="lab-title">
    <div class="atmosphere" aria-hidden="true"><i class="ambient-orb light-blue"></i><i class="ambient-orb light-lilac"></i><i class="ambient-orb light-mint"></i></div>
    <div class="canvas-surface" id="canvas" tabindex="0" role="region" aria-label="Agent 无限画布" aria-describedby="canvas-instructions">
      <div class="dot-field" id="dot-field" aria-hidden="true"></div>
      <img class="canvas-crystal" src="${nodeCustomUrl}" alt="" draggable="false">
      <div class="world" id="world">
        <svg class="fiber-layer" id="fiber-layer" aria-label="节点连线">
          <defs><filter id="pulse-blur" x="-120%" y="-120%" width="340%" height="340%"><feGaussianBlur stdDeviation="3.6"/></filter></defs>
          <g id="fibers"></g>
          <g id="gap-paths" aria-hidden="true"><path class="port-hint"></path><path class="port-hint"></path></g>
          <g id="draft-wire" aria-hidden="true" visibility="hidden"><path class="wire-draft-halo"></path><path class="wire-draft"></path></g>
        </svg>
        <div class="gap-badge" id="gap-badge" aria-hidden="true"><svg class="icon"><use href="#i-break"></use></svg><span>待搭建</span></div>
        <div id="nodes"></div>
        <button type="button" class="world-control btn lab-glass" id="disconnect" aria-label="断开所选连线" title="断开连线" hidden><svg class="icon" aria-hidden="true"><use href="#i-close"></use></svg></button>
      </div>
    </div>
    <span class="sr-only" id="canvas-instructions">拖动空白处平移，滚轮缩放。拖动输出端口或依次点选两个端口连线。选中连线后可断开。</span>
    <div class="annotation-layer" id="annotation" aria-hidden="true" hidden>
      <svg id="annotation-svg">
        <g><path class="annotation-wash" pathLength="1"></path><path class="annotation-ink" pathLength="1"></path></g>
        <g><path class="annotation-wash" pathLength="1"></path><path class="annotation-ink" pathLength="1"></path></g>
      </svg>
      <div class="annotation-label" id="annotation-label"><svg class="icon"><use href="#i-spark"></use></svg><span></span></div>
    </div>

    <header class="workspace-top">
      <div class="topline">
        <div class="title-cluster">
          <div><h1 id="lab-title" tabindex="-1">${sandbox ? '我的智能体' : '知识库'}</h1><p>${sandbox ? '自由画布工作台 · 可视化编排与实测' : 'RAG · 检索增强生成'}</p></div>
          ${sandbox ? '' : `
          <div class="liquid" id="study-switch" role="group" aria-label="课程与实验">
            <button type="button" aria-pressed="false">课程</button><button type="button" aria-pressed="true">实验</button>
          </div>`}
        </div>
        ${sandbox ? `
        <div class="liquid project-switch" id="project-switch" role="group" aria-label="智能体项目">
          <button type="button" aria-pressed="true">校园问答 Agent</button><button type="button" aria-pressed="false">+ 新建空白智能体</button>
        </div>` : `
        <nav class="progress lab-glass" aria-label="实验进度" id="progress">
          <button class="step" type="button" data-step="0" aria-current="step"><span class="step-index">01</span><svg class="icon" aria-hidden="true"><use href="#i-check"></use></svg><span>切块</span></button>
          <button class="step" type="button" data-step="1"><span class="step-index">02</span><svg class="icon" aria-hidden="true"><use href="#i-check"></use></svg><span>检索</span></button>
          <button class="step" type="button" data-step="2"><span class="step-index">03</span><svg class="icon" aria-hidden="true"><use href="#i-check"></use></svg><span>约束</span></button>
          <button class="step" type="button" data-step="3"><span class="step-index">04</span><svg class="icon" aria-hidden="true"><use href="#i-check"></use></svg><span>实测</span></button>
        </nav>`}
        <div class="run-controls">
          ${sandbox ? `
          <button type="button" class="btn course-link lab-glass" id="course-link"><svg class="icon" aria-hidden="true"><use href="#i-book"></use></svg>L6 课程与实验</button>` : `
          <div class="liquid" id="mode-switch" role="group" aria-label="实验方式">
            <button type="button" aria-pressed="true">导师领航</button><button type="button" aria-pressed="false">自由搭建</button>
          </div>`}
          <button type="button" class="btn primary" id="run-test"><span class="primary-icon"><svg class="icon" aria-hidden="true"><use href="#i-play"></use></svg></span><span>运行测试</span></button>
        </div>
      </div>
      <div class="shelf">
        <div class="shelf-group" id="shelf-group">
          <button type="button" class="btn tray-toggle lab-glass" id="tray-toggle" aria-controls="tray" aria-expanded="false"><svg class="icon" aria-hidden="true"><use href="#i-plus"></use></svg>添加节点</button>
          <div class="tray lab-glass" id="tray" role="group" aria-label="节点托盘">
            <button class="tile" type="button" data-add="knowledge" data-core><svg class="icon" aria-hidden="true"><use href="#i-book"></use></svg>校园手册</button>
            <button class="tile" type="button" data-add="chunk" data-core><svg class="icon" aria-hidden="true"><use href="#i-layout"></use></svg>文档切片</button>
            <button class="tile" type="button" data-add="retrieve" data-core><svg class="icon" aria-hidden="true"><use href="#i-focus"></use></svg>语义检索</button>
            <button class="tile" type="button" data-add="generate" data-core><svg class="icon" aria-hidden="true"><use href="#i-spark"></use></svg>大模型生成</button>
            <button class="tile" type="button" data-add="filter"><svg class="icon" aria-hidden="true"><use href="#i-filter"></use></svg>旧公告过滤</button>
            <button class="tile" type="button" data-add="rewrite"><svg class="icon" aria-hidden="true"><use href="#i-rewrite"></use></svg>查询改写</button>
            <button class="tile" type="button" data-add="guard"><svg class="icon" aria-hidden="true"><use href="#i-shield"></use></svg>拒答守卫</button>
            <button class="tile" type="button" data-add="verify"><svg class="icon" aria-hidden="true"><use href="#i-cite"></use></svg>引用核验器</button>
            <button class="tile custom-tile" type="button" id="custom-open"><svg class="icon" aria-hidden="true"><use href="#i-plus"></use></svg>自定义节点</button>
          </div>
        </div>
        <div class="graph-status" id="graph-status" role="status"><svg class="icon" aria-hidden="true"><use href="#i-break"></use></svg><span>链路待接通</span></div>
      </div>
      <div class="canvas-heading"><h2>${sandbox ? '项目画布' : 'Agent 编辑器'}</h2><span id="canvas-count"></span></div>
    </header>

    <div class="canvas-tools lab-glass" id="canvas-tools" role="group" aria-label="画布缩放和排布">
      <button type="button" id="zoom-out" aria-label="缩小" title="缩小"><svg class="icon" aria-hidden="true"><use href="#i-minus"></use></svg></button>
      <output id="zoom-value" aria-label="缩放比例">100%</output>
      <button type="button" id="zoom-in" aria-label="放大" title="放大"><svg class="icon" aria-hidden="true"><use href="#i-plus"></use></svg></button>
      <span class="tool-divider" aria-hidden="true"></span>
      <button type="button" id="fit" aria-label="一键居中" title="一键居中"><svg class="icon" aria-hidden="true"><use href="#i-focus"></use></svg><span class="tool-label">一键居中</span></button>
      <button type="button" id="arrange" aria-label="智能整理排布" title="智能整理排布"><svg class="icon" aria-hidden="true"><use href="#i-layout"></use></svg><span class="tool-label">智能整理排布</span></button>
    </div>
    <p class="canvas-tip"><svg class="icon" aria-hidden="true"><use href="#i-hand"></use></svg>拖动画布平移 · 滚轮缩放 · 拖动端口连线</p>

    <section class="tutor lab-glass" id="tutor" aria-labelledby="tutor-title" data-phase="idle">
      ${sandbox ? '' : `
      <div class="tutor-expand" id="concept-panel" inert>
        <div><div class="tutor-extra"><h3 id="concept-title"></h3><p id="concept-text"></p></div></div>
      </div>`}
      <div class="tutor-expand" id="ask-panel" inert>
        <div><div class="tutor-extra">
          <div class="tutor-suggestions" id="ask-suggestions"></div>
          <form class="tutor-form" id="ask-form"><input id="ask-input" aria-label="向 AI 导师提问" placeholder="问问当前 Agent 的配置与结果" maxlength="260" required><button type="submit" class="btn primary icon-btn" aria-label="发送问题"><svg class="icon" aria-hidden="true"><use href="#i-up"></use></svg></button></form>
          <p class="tutor-question" id="tutor-question" hidden></p>
        </div></div>
      </div>
      <div class="tutor-top">
        <div class="tutor-orb" aria-hidden="true">
          <span class="orb-wave"></span><span class="orb-wave"></span><span class="orb-wave"></span><i class="orb-mote a"></i><i class="orb-mote b"></i>
          <img src="${siriOrbUrl}" alt="" width="44" height="44">
        </div>
        <h2 id="tutor-title">AI 导师</h2>${sandbox ? '' : '<span class="tutor-step" id="tutor-step"></span>'}
        <div class="tutor-actions">
          ${sandbox ? `
          <button class="btn" type="button" id="diagnose-canvas"><svg class="icon" aria-hidden="true"><use href="#i-focus"></use></svg>诊断画布</button>` : `
          <button class="btn" type="button" id="concept-toggle" aria-expanded="false" aria-controls="concept-panel"><svg class="icon" aria-hidden="true"><use href="#i-book"></use></svg>本步知识点<svg class="icon" aria-hidden="true"><use href="#i-chevron"></use></svg></button>`}
          <button class="btn" type="button" id="ask-toggle" aria-expanded="false" aria-controls="ask-panel"><svg class="icon" aria-hidden="true"><use href="#i-chat"></use></svg>问导师</button>
        </div>
      </div>
      <p class="tutor-response" id="tutor-response"></p><span class="sr-only" id="tutor-live" aria-live="polite"></span>
      ${sandbox ? '' : '<div class="tutor-foot"><button class="btn" type="button" id="show-cue"><svg class="icon" aria-hidden="true"><use href="#i-focus"></use></svg>指给我看</button></div>'}
    </section>

    <section class="drawer lab-glass" id="inspector" aria-labelledby="inspector-title" inert>
      <div class="drawer-head"><div class="drawer-glyph"><svg class="icon" aria-hidden="true"><use href="#i-sliders"></use></svg></div><div><h2 id="inspector-title">节点检视</h2></div><button class="btn icon-btn" type="button" id="inspector-close" aria-label="关闭节点检视"><svg class="icon" aria-hidden="true"><use href="#i-close"></use></svg></button></div>
      <div class="drawer-scroll" id="inspector-content"></div>
    </section>

    <section class="drawer trial lab-glass" id="trial" aria-labelledby="trial-title" inert>
      <div class="drawer-head"><div class="drawer-glyph"><svg class="icon" aria-hidden="true"><use href="#i-play"></use></svg></div><div><h2 id="trial-title">${sandbox ? '测试结果' : '实战试炼'}</h2><p class="trial-status" id="trial-status" role="status"></p></div><button class="btn icon-btn" type="button" id="trial-close" aria-label="收起${sandbox ? '测试结果' : '实战试炼'}"><svg class="icon" aria-hidden="true"><use href="#i-close"></use></svg></button></div>
      <div class="drawer-scroll" id="trial-scroll">
        <div class="trial-scenarios" id="trial-scenarios" role="group" aria-label="测试场景"></div>
        <form class="trial-form" id="trial-form"><input id="trial-input" placeholder="输入校园问题" aria-label="测试问题" maxlength="280" required><button type="submit" class="btn icon-btn" aria-label="测试此问题"><svg class="icon" aria-hidden="true"><use href="#i-up"></use></svg></button></form>
        <article class="trial-answer" id="trial-answer" aria-labelledby="trial-answer-title">
          <h3 id="trial-answer-title">Agent 回答</h3><p class="trial-question" id="trial-question"></p><div class="answer-copy" id="answer-copy" aria-live="polite"></div>
        </article>
        <details class="trial-detail" id="trial-sources" hidden><summary><svg class="icon" aria-hidden="true"><use href="#i-chevron"></use></svg>核对引用原文</summary><div id="source-results"></div></details>
        <details class="trial-detail" id="trial-log"><summary><svg class="icon" aria-hidden="true"><use href="#i-chevron"></use></svg>节点运行回执</summary><ul id="log-results"></ul></details>
        <section class="eval" aria-labelledby="eval-title"><h3 id="eval-title">${sandbox ? '链路核验' : '实验评估'}</h3><div id="eval-results"></div></section>
        ${sandbox ? '' : `
        <div class="record-action"><button class="btn primary" type="button" data-rag-submit disabled><svg class="icon" aria-hidden="true"><use href="#i-check"></use></svg>提交实验记录</button></div>
        <section class="certificate" id="certificate" hidden><svg class="icon" aria-hidden="true"><use href="#i-award"></use></svg><div><h3>实验通关凭证</h3><p>三项核验通过 · 校园问答 Agent 已就绪</p></div><button class="btn" type="button" data-rag-submit disabled>提交实验记录</button></section>`}
      </div>
    </section>

    <div class="workshop-mask" id="workshop-mask" aria-hidden="true" hidden></div>
    <dialog class="workshop lab-glass" aria-modal="true" id="workshop" aria-labelledby="workshop-title">
      <div class="workshop-head"><img src="${nodeCustomUrl}" alt=""><h2 id="workshop-title">自定义节点工坊</h2><button class="btn icon-btn" type="button" id="workshop-close" aria-label="关闭节点工坊"><svg class="icon" aria-hidden="true"><use href="#i-close"></use></svg></button></div>
      <form class="workshop-form fields" id="workshop-form">
        <label class="field">节点名字<input id="custom-name" name="name" maxlength="28" placeholder="学姐补充贴士" autofocus></label>
        <div class="field"><span id="role-label">节点角色</span>
          <div class="liquid role-dock" id="role-switch" role="group" aria-labelledby="role-label">
            <button type="button" aria-pressed="true">知识增强</button><button type="button" aria-pressed="false">前置改写</button><button type="button" aria-pressed="false">输出加工</button>
          </div>
        </div>
        <label class="field"><span id="custom-field-label"></span><textarea id="custom-text" name="content" rows="4" required maxlength="700"></textarea><small id="custom-help"></small></label>
        <div class="field"><span id="swatch-label">玻璃色温</span>
          <div class="swatches" id="swatches" role="group" aria-labelledby="swatch-label">
            <button class="btn swatch" type="button" data-tone="blue" aria-pressed="false">冰蓝</button><button class="btn swatch" type="button" data-tone="mint" aria-pressed="false">海青</button><button class="btn swatch" type="button" data-tone="violet" aria-pressed="true">紫靛</button>
          </div>
        </div>
        <div class="workshop-footer"><button class="btn" id="workshop-cancel" type="button">取消</button><button class="btn primary" type="submit"><svg class="icon" aria-hidden="true"><use href="#i-plus"></use></svg>加入画布</button></div>
      </form>
    </dialog>
  </section>
`
