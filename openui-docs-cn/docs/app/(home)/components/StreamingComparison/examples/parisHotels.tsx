import { Award, Coins, Heart, Sparkles, Sun, TrainFront, Waves, Wifi } from "lucide-react";
import type { ComparisonExample } from "../types";

/* The homepage's first example: a modern hotel in Paris, as a wall of text
   versus photo cards, quick-fact tiles and a featured hotel card. */
export const PARIS_HOTELS: ComparisonExample = {
  prompt: "我想要一家位于 Paris、设计现代的酒店",
  left: {
    label: "不使用",
    follow: true,
    blocks: [
      { type: "heading", text: "Paris 的现代设计酒店" },
      {
        type: "paragraph",
        text: "Paris 有大量现代设计风格的酒店可选，将当代建筑、考究的室内设计与高品质服务融为一体。其中许多酒店位于市中心地段，临近主要地标、商圈和文化景点，无论初次到访还是故地重游，都是便利的下榻之选。城里的现代酒店大多强调简洁的线条、天然的材质、精心设计的灯光和开阔的空间布局，同时保留 Paris 式的优雅气质。",
      },
      {
        type: "bullets",
        items: [
          "Le Horizon —— 城市边缘的一座纤细玻璃塔楼，极简客房搭配可俯瞰 Paris 日落全景的屋顶酒吧。客人多因其沉静的设计、周到的服务和开阔的视野而选择这里。",
          "Hôtel Atelier —— 步行片刻即达 Louvre 的采光充足的现代建筑，提供带私人阳台的宽敞客房、家庭套房和氛围轻松的全日餐厅，整体是简约的当代室内设计。",
        ],
      },
      {
        type: "paragraph",
        text: "纵观 Paris 酒店市场，高端酒店近几个月的入住率保持相对稳定，说明需求平稳，没有剧烈的季节性波动。计划入住的游客需要留意当地货币是欧元，日常体验还包括品尝经典法式美食，如马卡龙、可丽饼、酥皮点心和咖啡馆菜品。城市的公共交通系统——地铁、公交和市郊火车——覆盖广泛且高效。",
      },
      {
        type: "paragraph",
        text: "在周边，游客常去左岸的 Musée d'Orsay，乘日落游船沿 Seine 河而行，逛 Le Marais 的设计买手店，或在 Saint-Germain-des-Prés 的酒吧间度过一晚。这些体验大多可以提前预订，部分酒店还可通过礼宾部安排。",
      },
      {
        type: "paragraph",
        text: "出行时机上，春季气候温和、街道花开、白昼更长，最受欢迎；初秋则气温舒适、人流更少。",
      },
    ],
  },
  /* Photos: Unsplash License, modern hotel-style buildings; see
     public/homepage/paris/photo-credits.txt. */
  right: {
    label: "使用 OpenUI",
    blocks: [
      { type: "heading", text: "Paris 的现代设计酒店" },
      {
        type: "muted",
        text: "为你的旅程精选的现代设计住宿推荐。",
      },
      {
        type: "cards",
        variant: "poster",
        cards: [
          {
            image: "/docs-cn/openui/homepage/paris/hotel-1.jpg",
            imageAlt: "夕阳天空下的一座玻璃塔楼",
            badge: { label: "免费 WiFi", icon: <Wifi aria-hidden />, tone: "green" },
            title: "Le Horizon",
            description: "屋顶",
            rating: "4.7",
            priceLevel: 3,
          },
          {
            image: "/docs-cn/openui/homepage/paris/hotel-2.jpg",
            imageAlt: "仰视一座白色格构塔楼",
            badge: { label: "亲子友好", icon: <Heart aria-hidden />, tone: "purple" },
            title: "Hôtel Atelier",
            description: "市中心",
            rating: "4.5",
            priceLevel: 1,
          },
          {
            image: "/docs-cn/openui/homepage/paris/hotel-3.jpg",
            imageAlt: "浅色天空下的一栋砖木建筑",
            badge: { label: "Spa", icon: <Waves aria-hidden />, tone: "blue" },
            title: "Maison Bois",
            description: "木质建筑",
            rating: "4.6",
            priceLevel: 2,
          },
          {
            image: "/docs-cn/openui/homepage/paris/hotel-4.jpg",
            imageAlt: "夜空下亮灯的玻璃塔楼",
            badge: { label: "设计之选", icon: <Sparkles aria-hidden />, tone: "amber" },
            title: "Verre Seine",
            description: "河畔",
            rating: "4.8",
            priceLevel: 3,
          },
        ],
      },
      {
        type: "tiles",
        tiles: [
          { icon: <Sun aria-hidden />, tone: "yellow", value: "晴，全周 24°" },
          { icon: <TrainFront aria-hidden />, tone: "blue", value: "5 分钟内可达地铁" },
          { icon: <Coins aria-hidden />, tone: "green", value: "所有价格均为欧元" },
        ],
      },
      {
        type: "feature",
        badge: { label: "首推", icon: <Award aria-hidden />, tone: "amber" },
        image: "/docs-cn/openui/homepage/paris/hotel-feature.jpg",
        imageAlt: "蓝天下一栋包裹赤陶色鳍片的圆角建筑",
        title: "Villa Lumière",
        rating: "4.9",
        reviews: "（812 条评价）",
        description: "Montmartre 的一家赤陶色精品酒店，仅有 12 间套房。",
        tags: ["免费 WiFi", "Spa", "Montmartre"],
        price: "每晚 €540 起",
        action: "预订",
      },
    ],
  },
};
