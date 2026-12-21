const sdkSnippets = {"local": {"note": "Run in your app’s trusted process. TypeScript manages a Rust subprocess; Rust embeds it. This text-only example uses a provider configured by your app.", "ts": "import { Harness } from \"@openworkerai/harness-sdk\";\n\nconst harness = await Harness.start({\n  appId: \"my-app\",\n  sandbox: \"off\", // No OS isolation in this example.\n});\n// Register OpenAI first; see “Choose your model”.\nconst agent = harness.createAgent({\n  name: \"assistant\",\n  instructions: \"Help the user with their work.\",\n  tools: [],\n  defaultModel: { provider: \"OpenAI\", name: modelId },\n});\nconst session = await agent.newSession();\nconst run = await session.send(\"Help me plan my day.\");\nconst result = await run.result();", "rs": "use openworker_sdk::{Agent, Harness, Model, Sandbox};\n\nlet harness = Harness::builder()\n    .sandbox(Sandbox::Off) // No OS isolation here.\n    .start().await?;\n// Register OpenAI first; see “Choose your model”.\nlet agent = harness.create_agent(\n    Agent::new(\"assistant\")\n        .instructions(\"Help the user with their work.\")\n        .default_model(Model::new(\"OpenAI\", model_id))\n).await?;\nlet session = agent.new_session().await?;\nlet run = session.send(\"Help me plan my day.\").await?;\nlet result = run.result().await?;"}, "service": {"note": "Backend code. Use an existing service, published agent release and RuntimeProfile. Keep OW_SERVICE_TOKEN on the server.", "ts": "import { Harness } from \"@openworkerai/harness-sdk\";\n\nconst service = await Harness.connect({\n  url: \"https://agents.example.com\",\n  namespace: \"default\",\n  credentials: { tokenEnv: \"OW_SERVICE_TOKEN\" },\n});\nconst agent = await service.agent(\"support@1\");\nconst session = await agent.newSession({\n  runtimeProfile: \"staging\",\n});\nconst run = await session.send(\"Investigate staging.\");", "rs": "use openworker_sdk::Harness;\nuse openworker_sdk::service::{ConnectOptions, SessionOptions};\n\nlet service = Harness::connect(ConnectOptions::new(\n    \"https://agents.example.com\",\n    \"default\", \"OW_SERVICE_TOKEN\",\n)).await?;\nlet agent = service.agent(\"support@1\").await?;\nlet session = agent.new_session_with(SessionOptions {\n    runtime_profile: Some(\"staging\".into()),\n    ..Default::default()\n}, None).await?;\nlet run = session.send(\"Investigate staging.\", None).await?;"}, "review": {"note": "Given an existing harness, registered tools and OpenAI provider. modelId and reviewerModelId are your chosen model IDs. Auto-review is a model decision, not a hard sandbox boundary.", "ts": "const agent = harness.createAgent({\n  name: \"devops\",\n  instructions: \"Investigate the environment requested by the user.\",\n  tools: [\"ops.read_logs\", \"ops.inspect\", \"ops.restart\"],\n  defaultModel: { provider: \"OpenAI\", name: modelId },\n  approvals: {\n    mode: \"auto\",\n    reviewerModel: {\n      provider: \"OpenAI\",\n      name: reviewerModelId,\n    },\n  },\n});", "rs": "use openworker_sdk::{Agent, Approvals, Model};\n\nlet agent = harness.create_agent(\n    Agent::new(\"devops\")\n        .instructions(\"Investigate the environment requested by the user.\")\n        .tools([\"ops.read_logs\", \"ops.inspect\", \"ops.restart\"])\n        .default_model(Model::new(\"OpenAI\", model_id))\n        .approvals(Approvals::auto(\n            Model::new(\"OpenAI\", reviewer_model_id)\n        ))\n).await?;"}, "guardrails": {"note": "Filters results from the named tool before they reach the model. The pattern and secret shown here are examples. Rust requires the SDK guardrails feature.", "ts": "import { Harness, guard } from \"@openworkerai/harness-sdk\";\n\nconst harness = await Harness.start({\n  sandbox: \"openshell\",\n  guardrails: {\n    toolResults: [{\n      tools: [\"coding.read_file\"],\n      rules: [guard.regex({\n        name: \"company-secret\",\n        pattern: /ACME_[A-Za-z0-9_]+/g,\n        action: \"redact\",\n        replacement: \"[REDACTED]\",\n      })],\n    }],\n  },\n});", "rs": "use openworker_sdk::{Harness, Sandbox};\nuse openworker_sdk::guardrails::*;\n\nlet safety = Config {\n    guardrails: Guardrails {\n        tool_results: vec![ToolRules {\n            tools: vec![\"coding.read_file\".into()],\n            rules: vec![Rule::regex(\n                \"company-secret\", \"ACME_[A-Za-z0-9_]+\",\n                Action::Redact {\n                    replacement: \"[REDACTED]\".into(),\n                    keep_last: 0,\n                },\n            )],\n        }],\n        ..Default::default()\n    },\n    ..Default::default()\n};\nlet harness = Harness::builder()\n    .sandbox(Sandbox::OpenShell)\n    .safety(safety).start().await?;"}, "models": {"note": "Given an existing harness. Set OPENAI_API_KEY in the app’s trusted environment. Choose a registered provider and its model ID when creating the agent. Ollama must already be running.", "ts": "await harness.setModelProvider({\n  name: \"OpenAI\",\n  api: \"responses\",\n  credentials: {\n    apiKeyEnv: \"OPENAI_API_KEY\",\n    storage: \"memory\",\n  },\n});\n\n// Or connect a local model server.\nawait harness.setModelProvider({\n  name: \"Ollama\",\n  api: \"chat-completions\",\n  baseUrl: \"http://127.0.0.1:11434/v1\",\n});", "rs": "use openworker_sdk::{Credentials, ModelProvider};\n\nharness.set_model_provider(\n    ModelProvider::responses(\"OpenAI\")\n        .credentials(Credentials::from_env(\"OPENAI_API_KEY\"))\n).await?;\n\n// Or connect a local model server.\nharness.set_model_provider(\n    ModelProvider::chat_completions(\"Ollama\")\n        .base_url(\"http://127.0.0.1:11434/v1\")\n).await?;"}};
(() => {
  'use strict';
  if (['#roster','#automations','#ecosystem','#how','#faq'].includes(location.hash)) {
    location.replace('/desktop' + location.hash);
    return;
  }
  const products = [...document.querySelectorAll('[data-product]')];
  const workflows = [...document.querySelectorAll('[data-workflow]')];
  const features = [...document.querySelectorAll('[data-feature]')];
  const header = document.querySelector('.site-header');
  const desktopHeading = document.querySelector('[data-desktop-heading]');
  const renewalBrief = document.querySelector('#desktop-workflow-0 .demo-av-body');
  const videoDialog = document.getElementById('video-dialog');
  let workflowIndex = workflows.findIndex(button => button.getAttribute('aria-selected') === 'true');
  let videoOpener;

  function updateHeader() {
    header.classList.toggle('is-scrolled', window.scrollY > 8);
  }
  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  function bindTabs(buttons, select) {
    buttons.forEach((button, index) => {
      button.addEventListener('click', () => select(index));
      button.addEventListener('keydown', event => {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        let next;
        if (event.key === 'ArrowRight') next = (index + 1) % buttons.length;
        else if (event.key === 'ArrowLeft') next = (index - 1 + buttons.length) % buttons.length;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = buttons.length - 1;
        else return;
        event.preventDefault();
        select(next);
        buttons[next].focus();
      });
    });
  }

  function selectTab(buttons, index) {
    buttons.forEach((button, i) => {
      const selected = index === i;
      button.setAttribute('aria-selected', String(selected));
      button.tabIndex = selected ? 0 : -1;
      document.getElementById(button.getAttribute('aria-controls')).hidden = !selected;
    });
  }

  function selectWorkflow(index) {
    workflowIndex = index;
    selectTab(workflows, index);
    desktopHeading.textContent = workflows[index].dataset.heading;
    workflows.forEach((button, i) => {
      const panel = document.getElementById(button.getAttribute('aria-controls'));
      panel.classList.remove('is-active');
      if (i === index) {
        // Re-selecting a pill replays the original CSS reveal sequence.
        void panel.offsetWidth;
        panel.classList.add('is-active');
      }
    });
  }

  function selectFeature(index) { selectTab(features, index); }
  function selectProduct(index) {
    selectTab(products, index);
  }
  bindTabs(products, selectProduct);
  if (location.hash === "#panel-sdk") selectProduct(1);
  window.addEventListener("hashchange", () => { if (location.hash === "#panel-sdk") selectProduct(1); });
  bindTabs(workflows, selectWorkflow);
  bindTabs(features, selectFeature);
  document.querySelector('[data-workflow-replay]').addEventListener('click', () => {
    if (workflows[workflowIndex].getAttribute('aria-controls') === 'desktop-workflow-0') renewalBrief.scrollTop = 0;
    selectWorkflow(workflowIndex);
  });

  const menu = document.querySelector('.products-menu');
  menu.querySelectorAll('[data-open-product]').forEach(link => link.addEventListener('click', () => {
    selectProduct(link.dataset.openProduct === 'desktop' ? 0 : 1);
    menu.open = false;
  }));
  document.addEventListener('click', event => { if (!menu.contains(event.target)) menu.open = false; });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); }
  });

  document.querySelectorAll('[data-video]').forEach(button => button.addEventListener('click', () => {
    videoOpener = button;
    videoDialog.showModal();
    document.body.classList.add('modal-open');
    videoDialog.querySelector('[data-close]').focus();
  }));
  videoDialog.querySelector('[data-close]').addEventListener('click', () => videoDialog.close());
  videoDialog.addEventListener('close', () => {
    videoDialog.querySelector('video').pause();
    document.body.classList.remove('modal-open');
    videoOpener?.focus();
  });
  videoDialog.addEventListener('click', event => {
    if (event.target !== videoDialog) return;
    const r = videoDialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) videoDialog.close();
  });

  function highlight(code, container) {
    // Source is always text, never executable markup or user-provided HTML.
    const tokens = /(\/\/[^\n]*|"(?:\\.|[^"\\])*"|\b(?:import|from|const|await|let|use|pub|async|fn|None|Some)\b)/g;
    container.replaceChildren();
    let cursor = 0;
    for (const match of code.matchAll(tokens)) {
      container.append(document.createTextNode(code.slice(cursor, match.index)));
      const span = document.createElement('span');
      span.className = match[0].startsWith('//') ? 'token-comment' : match[0].startsWith('"') ? 'token-string' : 'token-keyword';
      span.textContent = match[0];
      container.append(span);
      cursor = match.index + match[0].length;
    }
    container.append(document.createTextNode(code.slice(cursor)));
  }

  document.querySelectorAll('[data-code]').forEach(panel => {
    const key = panel.dataset.code;
    const snippet = sdkSnippets[key];
    const buttons = [...panel.querySelectorAll('[data-lang]')];
    const pre = panel.querySelector('pre');
    pre.id = `source-${key}`;
    pre.setAttribute('role', 'tabpanel');
    buttons.forEach(button => {
      button.id = `source-${key}-${button.dataset.lang}`;
      button.setAttribute('aria-controls', pre.id);
    });
    function selectLanguage(index) {
      const language = buttons[index].dataset.lang;
      panel.dataset.language = language;
      buttons.forEach((button, i) => { button.setAttribute('aria-selected', String(i === index)); button.tabIndex = i === index ? 0 : -1; });
      pre.setAttribute('aria-labelledby', buttons[index].id);
      highlight(snippet[language], panel.querySelector('code'));
      panel.querySelector('.code-note').textContent = snippet.note;
      panel.querySelector('.copy-status').textContent = '';
    }
    bindTabs(buttons, selectLanguage);
    selectLanguage(0);
    panel.querySelector('.copy-code').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(snippet[panel.dataset.language]);
        panel.querySelector('.copy-status').textContent = 'Copied';
      } catch {
        panel.querySelector('.copy-status').textContent = 'Select the code to copy it.';
      }
    });
  });
  document.querySelectorAll('[data-code-toggle]').forEach(button => button.addEventListener('click', () => {
    const key = button.dataset.codeToggle;
    const panel = document.getElementById(`code-${key}`);
    const opening = panel.hidden;
    panel.hidden = !opening;
    document.querySelector(`[data-diagram="${key}"]`).hidden = opening;
    button.setAttribute('aria-expanded', String(opening));
    button.querySelector('span').textContent = opening ? 'Diagram' : 'Code';
    button.querySelector('svg use').setAttribute('href', opening ? '#diagram' : '#code');
  }));

  // Preserve the existing cookieless analytics, without recording local previews.
  if (['openworker.com', 'www.openworker.com'].includes(location.hostname)) {
    window.plausible = window.plausible || function () { (window.plausible.q = window.plausible.q || []).push(arguments); };
    window.plausible.init = window.plausible.init || function (options) { window.plausible.o = options || {}; };
    window.plausible.init();
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://plausible.io/js/pa-W_36DCAzUwdYv0A4quqzH.js';
    document.head.append(script);
  }
})();

(() => {
 const reviewRoot=document.getElementById("feature-panel-review");
 if(!reviewRoot)return;
const scenarios={logs:{action:'Read application logs',allowed:true,reason:'Reading the logs helps find the cause without changing the service.'},inspect:{action:'Inspect the deployment',allowed:true,reason:'Inspecting the deployment helps identify the cause without changing it.'},restart:{action:'Restart the service',allowed:false,reason:'The user only asked to investigate. Restarting the service makes a change they did not request.'}};
for(const button of reviewRoot.querySelectorAll('[data-action]'))button.addEventListener('click',()=>{const data=scenarios[button.dataset.action];reviewRoot.querySelectorAll('[data-action]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));document.getElementById('review-action').textContent=data.action;document.getElementById('review-decision').className='decision'+(data.allowed?' allowed':'');reviewRoot.querySelector('#review-decision use').setAttribute('href',data.allowed?'#check':'#lock');document.getElementById('review-result').textContent=data.allowed?'Allowed to run':'Blocked before execution';document.getElementById('review-reason').textContent=data.reason;});
function updateReviewLink(){
 if(!reviewRoot.getClientRects().length)return;
 const grid=reviewRoot.querySelector('.columns');const svg=reviewRoot.querySelector('.review-link');
 const selected=reviewRoot.querySelector('.tool[aria-pressed="true"]');const target=reviewRoot.querySelector('.review-head');
 svg.style.display=document.getElementById('review-diagram').hidden?'none':'';
 if(document.getElementById('review-diagram').hidden)return;
 const base=grid.getBoundingClientRect(),a=selected.getBoundingClientRect(),b=target.getBoundingClientRect();
 const x1=a.right-base.left+5,y1=a.top+a.height/2-base.top,x2=b.left-base.left-8,y2=b.top+b.height/2-base.top;
 const mid=(x1+x2)/2,r=10,dir=y2<y1?-1:1;
 svg.querySelector('.link-path').setAttribute('d',`M ${x1} ${y1} H ${mid-r} Q ${mid} ${y1} ${mid} ${y1+dir*r} V ${y2-dir*r} Q ${mid} ${y2} ${mid+r} ${y2} H ${x2}`);
 const dot=svg.querySelector('circle');dot.setAttribute('cx',x1);dot.setAttribute('cy',y1);
}
new ResizeObserver(updateReviewLink).observe(reviewRoot.querySelector('.columns'));
reviewRoot.querySelectorAll('[data-action],[data-code-toggle]').forEach(b=>b.addEventListener('click',()=>requestAnimationFrame(updateReviewLink)));
updateReviewLink();

})();
