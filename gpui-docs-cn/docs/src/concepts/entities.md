---
title: "实体与数据流"
description: "使用 GPUI 实体存储、共享并观察状态。"
---

# 实体与数据流

实体（Entity）是一个 `T` 类型的值，GPUI 将它作为应用中的一个独立部分来管理。它可以是一份文档、一个实现了 `Render` 的视图，也可以是一个响应其他实体事件的监听器。`Entity<T>` 是指向该值的句柄：克隆句柄后，应用的两个部分就能操作同一个实体。

[ownership 示例][ownership]创建了两个 `Counter` 实体。第一个发出一次变更；第二个将增量翻倍，并加到自己的计数上。

```rust
{{#include ../../../crates/gpui/examples/ownership_post.rs:24:42}}
```

## 创建实体 {#create-an-entity}

调用 `cx.new` 创建实体并获取它的 `Entity<T>` 句柄。构造函数接收新实体的 `Context<T>`：这是代表该实体运行的代码所用的[上下文](contexts.md)。它提供 `App` 的一切能力，并添加实体专属的操作，例如 `notify`、`emit` 以及注册监听器。在这里，第二个计数器用它的上下文订阅第一个计数器的变更，并读取第一个计数器的初始值。

渲染期间，如果某个状态属于视图内部的元素而非视图本身，例如下拉菜单是否展开，请使用 `window.use_state(cx, ...)`。你不需要在父视图上添加字段，也不需要单独的视图类型。它在首次使用时创建实体，并在同一元素路径与调用位置的后续帧中返回同一个实体。当该实体通知时，GPUI 会重新渲染调用 `use_state` 的视图。对于同一调用位置的重复调用，例如列表中的多行，请使用带稳定条目键的 `window.use_keyed_state`。一旦元素不再渲染，窗口就会丢弃它的句柄；但另一个强句柄仍能让该实体存活。

如果需要在构造实体值之前拿到实体的 ID，`cx.reserve_entity` 和 `cx.insert_entity` 会把创建拆成这两个步骤。

## 读取与更新状态 {#read-and-update-state}

传入 `&App` 调用 `counter.read(cx)`，即可借用一个 `&Counter`。对同一实体进行多次共享读取没有问题。当你持有 `AppContext` 并希望从读取闭包返回结果时，请使用 `counter.read_with(cx, |counter, cx| ...)`。

调用 `counter.update(cx, ...)` 修改状态。在闭包内使用它接收到的 `&mut Counter` 和 `&mut Context<Counter>`。更新闭包运行期间，不要通过句柄读取或更新同一个实体：更新持有独占访问权，因此通过句柄再次进入它会 panic。即使你先经过另一个实体再回到第一个实体，这条规则同样适用。

当闭包还需要一个 `Window` 时，请配合视觉上下文（visual context）使用 `counter.update_in(cx, ...)`。要整体替换值并通知观察者，请使用 `counter.write(cx, value)`。

## 用 `WeakEntity` 打破引用循环 {#weak-entity}

如果某个引用不应让目标保持存活，例如子项指回父项，请使用 `entity.downgrade()`。克隆 `Entity<T>` 会创建另一个强句柄，而不是状态的副本。如果两个实体互相持有对方的强句柄，那么即使应用的其他部分都丢弃了句柄，这两个实体依然存活。

调用 `WeakEntity<T>::upgrade()` 获取强句柄；如果实体已不存在，则得到 `None`。你也可以在弱句柄上调用 `update` 或 `read_with`，并在实体不复存在时处理由此产生的错误。

## 监听另一个实体 {#observe-state-changes}

订阅（subscription）是一个回调，当另一个实体发生某些事情时，GPUI 会代表一个实体运行它。请在监听方实体的上下文上注册：当另一个实体调用 `notify` 时，`cx.observe` 运行它；当另一个实体发出事件时，`cx.subscribe` 运行它。这两种调用都不会内联运行你的回调：GPUI 会在最外层应用更新结束后投递这些副作用（Effect），并把监听器自己的状态与上下文传给回调。

两个方法都返回一个 `Subscription` 句柄。句柄存在期间，回调保持注册状态；丢弃句柄即注销它。调用 `.detach()` 会放弃句柄但不注销，因此回调与两个实体存活同样久。[选择订阅的生命周期](#keep-subscriptions-alive)说明了何时该用哪种方式。

### 观察状态变化 {#notifications}

当状态变化会影响渲染，或需要传达给观察者时，请调用 `cx.notify()`。GPUI 在处理更新的过程中，会使依赖该实体的渲染失效，并运行通过 `cx.observe` 注册的回调。`update` 内部的变更不会自行调用 `notify`。

当监听器需要读取最新状态，而不是接收描述每次变更的数据时，请使用 `cx.observe`。

### 发送类型化事件 {#send-typed-events}

当监听器需要知道发生了什么，而不只是知道状态变化了时，请使用事件。在发出事件的类型上实现 `EventEmitter<Event>`，在它的更新中调用 `cx.emit(event)`，并用 `cx.subscribe` 注册监听器。在这个示例中，`Counter` 实现了 `EventEmitter<Change>`，并发出一个 `increment` 为 `2` 的 `Change`。GPUI 在更新闭包结束后投递该事件，因此到断言时，订阅方的计数已经是 `4`。

发出事件并不能替代 `cx.notify()`。这两个调用面向不同的监听器：实体的观察者和该事件类型的订阅者。

### 选择订阅的生命周期 {#keep-subscriptions-alive}

如果监听器应当在两个实体存活期间始终响应，请分离（detach）订阅，ownership 示例就是这样做的。分离并不会让任何一个实体保持存活：释放发射器会移除它的监听器，而已被释放的订阅者无法再收到回调。

当你需要控制何时停止时，例如视图切换到另一份文档时，请把 `Subscription` 保存在字段中。丢弃句柄即注销回调。[testing 示例][testing]展示了如何把它存入 `_subscription`。

[ownership]: https://github.com/zed-industries/gpui/blob/main/crates/gpui/examples/ownership_post.rs
[testing]: https://github.com/zed-industries/gpui/blob/main/crates/gpui/examples/testing.rs
