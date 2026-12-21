import { Check, Clock3, Star } from "lucide-react";
import Image from "next/image";
import mapStyles from "./DeliveryMap.module.css";
import devices from "./DeviceFrames.module.css";
import { DeviceStatusBar } from "./DeviceStatusBar";
import ui from "./IllustrationUi.module.css";
import styles from "./PhoneIllustrations.module.css";

const promptLabels = [
  "在附近订晚餐",
  "自定义我的披萨",
  "把披萨加入购物车",
  "结算我的订单",
];

function Restaurant({ kind = "pizza" }: { kind?: "pizza" | "sushi" }) {
  const sushi = kind === "sushi";
  return (
    <div className={styles.restaurant}>
      <div className={styles.restaurantInfo}>
        <span className={styles.restaurantCategory}>
          {sushi ? "寿司 · 日本菜" : "披萨 · 意大利菜"}
        </span>
        <strong>{sushi ? "Sakura Zen" : "Luigi’s Hearth"}</strong>
        <span className={styles.restaurantRating}>
          <Star size={13} fill="currentColor" /> {sushi ? "4.8" : "4.7"}
          <small>{sushi ? "(320+)" : "(500+)"}</small>
        </span>
        <span className={styles.restaurantDelivery}>
          {sushi ? "25–35 分钟 · 免配送费" : "20–30 分钟 · 配送费 $2.99"}
        </span>
      </div>
      <Image
        src={sushi ? "/docs-cn/openui/appless/demo-sushi.jpg" : "/docs-cn/openui/appless/demo-pizza.jpg"}
        width={128}
        height={128}
        alt=""
      />
    </div>
  );
}

function PhoneContent({ scene }: { scene: number }) {
  if (scene === 0) {
    return (
      <>
        <div className={styles.answerHead}>
          <strong>附近的晚餐</strong>
          <span>配送到家</span>
        </div>
        <div className={styles.filters}>
          <span className={`${ui.button} ${ui.solid}`}>全部美食</span>
          <span className={ui.button}>披萨</span>
          <span className={ui.button}>寿司</span>
        </div>
        <div className={styles.foodGrid}>
          <Restaurant />
          <Restaurant kind="sushi" />
        </div>
      </>
    );
  }
  if (scene === 1) {
    return (
      <>
        <div className={styles.requestProductPhoto}>
          <Image src="/docs-cn/openui/appless/demo-pizza.jpg" fill sizes="(max-width: 767px) 42vw, 280px" alt="" />
        </div>
        <div className={styles.requestProductBody}>
          <span className={styles.restaurantCategory}>Luigi’s Hearth · 披萨</span>
          <div className={styles.requestProductTitle}>
            <strong>松露蘑菇</strong>
            <b>$25.00</b>
          </div>
          <p>果木炭烤饼底，配烤蘑菇、马苏里拉奶酪与松露油。</p>
          <span className={styles.requestProductMeta}>
            <Star size={14} fill="currentColor" /> 4.7 <Clock3 size={14} /> 18–20 分钟
          </span>
          <div className={styles.requestOption}>
            多加松露油 <span>+$2.00</span>
          </div>
        </div>
      </>
    );
  }
  if (scene === 2) {
    return (
      <>
        <div className={styles.answerHead}>
          <strong>你的购物车</strong>
          <span>Luigi’s Hearth</span>
        </div>
        <div className={styles.requestCartItem}>
          <Image src="/docs-cn/openui/appless/demo-pizza.jpg" width={110} height={110} alt="" />
          <div>
            <strong>松露蘑菇披萨</strong>
            <span>12 寸 · 多加松露淋酱</span>
            <b>$25.00</b>
          </div>
        </div>
        <div className={styles.requestCartTotal}>
          <span>
            小计 <b>$25.00</b>
          </span>
          <span>
            配送费 <b>$2.99</b>
          </span>
          <span>
            合计 <b>$30.11</b>
          </span>
        </div>
        <div className={styles.requestAction}>结账</div>
      </>
    );
  }
  return (
    <>
      <div className={styles.answerHead}>
        <strong>结账</strong>
        <span>Luigi’s Hearth</span>
      </div>
      <div className={styles.requestMap}>
        <svg
          className={mapStyles.map}
          viewBox="0 0 340 150"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <rect width="340" height="150" fill="var(--map-land)" />
          <path d="M0 0h56L20 150H0z" fill="var(--map-water)" />
          <path d="M250 0h72v35h-72zM64 102h52v48H64z" fill="var(--map-park)" />
          <g stroke="var(--map-road)" strokeWidth="9">
            <path d="M66-10 40 160M126-10 98 160M190-10 165 160M253-10 229 160M318-10 295 160M18 45 350 93M20 104 330 145M30-8 325 36" />
          </g>
          <path
            d="m109 116 8-56 126 18 8-40"
            fill="none"
            stroke="var(--map-route-halo)"
            strokeWidth="9"
            strokeLinecap="round"
          />
          <path
            d="m109 116 8-56 126 18 8-40"
            fill="none"
            stroke="var(--map-route)"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <circle
            cx="109"
            cy="116"
            r="7"
            fill="var(--map-route)"
            stroke="var(--map-road)"
            strokeWidth="3"
          />
          <circle
            cx="251"
            cy="38"
            r="10"
            fill="var(--map-pin)"
            stroke="var(--map-road)"
            strokeWidth="3"
          />
        </svg>
        <div>
          <strong>预计 18–20 分钟后送达</strong>
          <span>422 West 14th St</span>
        </div>
      </div>
      <div className={styles.requestCheckoutRow}>
        <span>家</span>
        <span>
          <Check size={14} /> 422 West 14th St
        </span>
      </div>
      <div className={styles.requestCheckoutRow}>
        <span>支付方式</span>
        <span>Visa ···· 4822</span>
      </div>
    </>
  );
}

export function RequestIllustration() {
  return (
    <div className={`${styles.wideScene} ${devices.devices} ${ui.ui}`}>
      <div className={styles.requestQueue}>
        <div className={styles.requestQueueTrack}>
          {Array.from({ length: 12 }, (_, index) => (
            <div className={styles.requestQueueItem} key={index} data-row={index}>
              {promptLabels[index % promptLabels.length]}
            </div>
          ))}
        </div>
      </div>
      <div className={`${styles.requestPhone} device device-iphone-14-pro`}>
        <div className="device-frame">
          <div className={`device-screen ${styles.requestScreen}`}>
            <DeviceStatusBar className={styles.requestStatus} />
            <div className={styles.requestScreens}>
              {promptLabels.map((label, index) => (
                <div className={styles.requestContent} key={label} data-scene={index}>
                  <PhoneContent scene={index} />
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="device-stripe" />
        <div className="device-header" />
        <div className="device-sensors" />
        <div className="device-btns" />
        <div className="device-power" />
      </div>
    </div>
  );
}
