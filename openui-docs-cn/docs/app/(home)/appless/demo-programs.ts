// Source: applessintro-html-demo/assets/appless-demo.js, presentation slide 16.
// Presentation programs adapted with photo cards and an illustrative map. Scripted replay, no model calls.
// demo-pizza.jpg is the presentation's Unsplash demo photo, reused with the same program.
export const scenes = [
  {
    key: "dinner",
    request: "在附近订晚餐",
    source:
      '@AppIcon("🍕", "#ff6b22")\nroot = Card([header, chips, categories, title, nearby, cta])\nheader = CardHeader("晚餐配送")\nchips = Chips(["全部", "评分最高", "最快送达", "$25 以下"])\ncategories = ListBlock([sushi, italian, thai], "CATEGORIES")\nsushi = FoodCategory("寿司", "/docs-cn/openui/appless/demo-sushi.jpg")\nitalian = FoodCategory("意餐", "/docs-cn/openui/appless/demo-pizza.jpg")\nthai = FoodCategory("泰餐", "/docs-cn/openui/appless/demo-thai.jpg")\ntitle = TextContent("附近热门", "large-heavy")\nnearby = ListBlock([sakura, luigi, thai2])\nsakura = ListItem("Sakura Zen", "4.8 ★ · 22 分钟 · $$", "/docs-cn/openui/appless/demo-sushi.jpg", "免配送费", Action([@ToAssistant("Open Sakura Zen menu")]))\nluigi = ListItem("Luigi’s Hearth", "4.7 ★ · 18 分钟 · $$", "/docs-cn/openui/appless/demo-pizza.jpg", "配送费 $2.99", Action([@ToAssistant("Open Luigi’s Hearth menu")]))\nthai2 = ListItem("Lemongrass Thai", "4.6 ★ · 30 分钟 · $$", "/docs-cn/openui/appless/demo-thai.jpg", "免配送费", Action([@ToAssistant("Open Lemongrass Thai menu")]))\ncta = Button("再来一单", Action([@ToAssistant("Open my usual dinner order")]), "primary")',
  },
  {
    key: "truffle",
    request: "自定义松露蘑菇披萨",
    source:
      '@AppIcon("🍕", "#ff6b22")\nroot = Card([hero, details, menu, cta])\nhero = ImageBlock("/docs-cn/openui/appless/demo-pizza.jpg", "Luigi’s Hearth")\ndetails = ProductDetails("松露蘑菇", "果木炭烤饼底，配烤蘑菇、马苏里拉奶酪与少许松露油。", "$25.00", "4.7", "18–20 分钟")\nmenu = ListBlock([extra, garlic], "自定义")\nextra = Toggle("多加松露油", true, "sparkles", "+$2.00")\ngarlic = Toggle("蒜香面包结", false, "circle-plus", "+$6.00")\ncta = Button("加入购物车", Action([@ToAssistant("Add the Truffle Mushroom pizza to cart and show the cart")]), "primary")',
  },
  {
    key: "cart",
    request: "把这份披萨加入购物车",
    source:
      '@AppIcon("🛒", "#bf5af2")\nroot = Card([header, items, summary, actions])\nheader = CardHeader("你的购物车", "LUIGI’S HEARTH")\nitems = ListBlock([pizza], "1 件商品")\npizza = ProductItem("松露蘑菇披萨", "12 寸 · 多加松露淋酱", "/docs-cn/openui/appless/demo-pizza.jpg", "$25.00")\nsummary = KVList([{label: "小计", value: "$25.00"}, {label: "配送费", value: "$2.99"}, {label: "预估税费", value: "$2.12"}, {label: "合计", value: "$30.11"}], "ORDER SUMMARY")\ncheckout = Button("结账", Action([@ToAssistant("Open checkout for Luigi’s Hearth")]), "primary")\nmore = Button("再逛逛", Action([@ToAssistant("Return to Luigi’s Hearth menu")]), "secondary")\nactions = Buttons([checkout, more])',
  },
  {
    key: "checkout",
    request: "用已保存的配送与支付信息结账",
    source:
      '@AppIcon("💳", "#0a84ff")\nroot = Card([header, map, delivery, payment, summary, place])\nheader = CardHeader("结账")\nmap = DeliveryMap("422 West 14th St", "18–20 分钟")\ndelivery = ListBlock([home, time, note], "配送信息")\nhome = ListItem("家", "422 West 14th St", "home", "Selected")\ntime = ListItem("送达时间", "18–20 分钟 · 今晚", "clock")\nnote = ListItem("添加备注", "不接受替换", "message-circle")\npayment = ListBlock([visa, pay], "支付方式")\nvisa = ListItem("Visa •• 4822", null, "credit-card", "Selected")\npay = ListItem("Apple Pay", null, "wallet")\nsummary = KVList([{label: "订单合计", value: "$30.11"}])\nplace = Button("提交订单", Action([@ToAssistant("Place the order and show confirmation")]), "primary")',
  },
] as const;
