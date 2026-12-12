---
title: 框架路由
description: CodeGraph 把 URL 模式链接到服务它们的处理器。
---

CodeGraph 能识别 Web 框架的路由文件，生成 `route` 节点，并用 `references` 边把它们链接到对应的处理器类或函数——因此查询某个视图或控制器的调用方时，绑定它的 URL 模式会直接浮现。

| 框架 | 识别的形态 |
|---|---|
| **Django** | `path()`, `re_path()`, `url()`, `include()` in `urls.py` (CBV `.as_view()`, dotted paths) |
| **Flask** | `@app.route('/path', methods=[...])`, blueprint routes |
| **FastAPI** | `@app.get(...)`, `@router.post(...)`, all standard methods |
| **Express** | `app.get(...)`, `router.post(...)` with middleware chains |
| **Elysia** (Bun) | Chains of `.get(...)`, `.post(...)`, `.route('TRACE', ...)` and `.ws(...)` on `new Elysia(...)`, `.group()` and `.guard()` callbacks, and functional plugins; each route is named by the full path a request takes, with the prefixes of `new Elysia({ prefix })`, `.group()` and a `.use(plugin)` in another file |
| **NestJS** | `@Controller` + `@Get/@Post/...`, GraphQL `@Resolver` + `@Query/@Mutation`, `@MessagePattern`/`@EventPattern`, `@SubscribeMessage` |
| **Laravel** | `Route::get()`, `Route::resource()`, `Controller@action`, tuple syntax |
| **Drupal** | `*.routing.yml` routes (`_controller`, `_form`, entity handlers); `hook_*` implementations in `.module`/`.theme`/`.install`/`.inc` and `#[Hook]` methods; `*.services.yml` services, and calls through `\Drupal::service()`; plugin definitions, as attributes or annotations |
| **CodeIgniter 3** | Every public controller method by convention, `$route[...]` in `routes.php`, HMVC modules; `$this->load` models, libraries and views |
| **Rails** | `get '/x', to: 'users#index'`, hash-rocket `=>` syntax |
| **Spring** | `@GetMapping`, `@PostMapping`, `@RequestMapping` on methods |
| **Play** | `GET`/`POST`/… verb routes in `conf/routes` → `Controller.method` actions (Scala + Java) |
| **Gin / chi / gorilla / mux** | `r.GET(...)`, `router.HandleFunc(...)` |
| **Axum / actix / Rocket** | `.route("/x", get(handler))` |
| **ASP.NET** | `[HttpGet("/x")]` attributes on action methods |
| **Vapor** | `app.get("x", use: handler)` |
| **React Router** / **SvelteKit** | Route component nodes |
| **Next.js** | App Router `page.tsx` and Pages Router pages; `route.ts` exports (`GET`, `POST`, …) and `pages/api/*` handlers as endpoints; the `proxy.ts` or `middleware.ts` that runs before them, by its `config.matcher` |
| **Vue Router** / **Nuxt** | `pages/` file-based routes, `server/api/` endpoints, route middleware |
| **Astro** | `src/pages/` file-based routes (`.astro` pages + `.ts` endpoints, `[param]`/`[...rest]` syntax) |

路由解析完全自动——没有任何需要配置的东西。只要某个框架文件被识别，它的路由就会在下一次索引或同步之后出现在图谱中。

## 路由之外

有些框架接线所连接的代码，从不点名它的另一端，静态解析跟不上。CodeGraph 同样把它们连起来，`codegraph_explore`、调用方与影响分析也会沿这些链接走：

- **Next.js**——没有任何代码导入应用的 `proxy.ts` 或 `middleware.ts`，它却会在 `config.matcher` 接纳的每条路由之前运行。每条这样的路由都链接到它——它的调用方就是它先行于其前的那些路由，影响分析则显示对它的修改会触及哪些路由。
- **C# + MediatR**——对 mediator 调用 `Send` 或 `Publish`，会抵达所发送消息对应处理器的 `Handle` 方法——无论该处理器实现的是 MediatR 的接口、你项目自己的（如 `ICommandHandler<T>`），还是第三方包的（如 Mediator 库的）。
- **ASP.NET Razor**——视图内联的 `<script>` 块会链接到它们调用的 JavaScript，于是只在视图里用到的 helper 不会再被当成未使用代码。`codegraph_explore` 的影响半径会把使用某符号的视图与其余调用方分开列出。
- **Tauri**——前端的 `invoke('save_file')`、tauri-specta 的类型化命令（如 `commands.saveFile()`）、或你自己对 `invoke` 的封装，都会抵达应答它的 Rust `#[tauri::command]` 函数——前提是应用已用 `generate_handler!` 或 tauri-specta 的 `collect_commands!` 注册过它。事件双向链接：一次 `emit` 会抵达该事件的 `listen` 处理器，从 Rust 到前端、再从前端回 Rust。
- **Drupal**——经由 `\Drupal::service('x')` 或 `$container->get('x')` 的调用，会抵达该服务类上的对应方法。
- **CodeIgniter 3**——经由 `$this->load` 加载物的调用（如 `$this->users_model->find()`）会抵达那个类的方法；`$this->load->view()` 则链接到视图文件。
