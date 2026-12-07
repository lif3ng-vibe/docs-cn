import { AndroidLogo } from "@phosphor-icons/react/dist/ssr";
import { ArrowLeft, Check, ChevronLeft, MoreVertical, Plus } from "lucide-react";
import { AppleLogo } from "../components/PlatformLogos";
import devices from "./DeviceFrames.module.css";
import { DeviceStatusBar } from "./DeviceStatusBar";
import ui from "./IllustrationUi.module.css";
import styles from "./PhoneIllustrations.module.css";

function NativeScreen({ android = false }: { android?: boolean }) {
  return (
    <div className={`${styles.nativeScreen} ${android ? styles.android : ""}`}>
      {android ? (
        <div className={styles.androidStatus} aria-hidden="true">
          <span>9:41</span>
          <span className={styles.androidSystem}>
            <svg width="18" height="14" viewBox="0 0 18 14" fill="currentColor">
              <path d="M1 10.5h2v2H1zm3-2h2v4H4zm3-2h2v6H7zm3-2h2v8h-2z" />
              <path d="M14 5.5h3v7h-3z" />
            </svg>
            <svg width="18" height="14" viewBox="0 0 18 14" fill="currentColor">
              <path d="M1 5.2a12 12 0 0 1 16 0l-1.5 1.8a9.5 9.5 0 0 0-13 0zM4 8.3a7.6 7.6 0 0 1 10 0l-1.5 1.8a5.2 5.2 0 0 0-7 0zM7.3 11.4a2.7 2.7 0 0 1 3.4 0L9 13z" />
            </svg>
            <span className={styles.androidBattery} />
          </span>
        </div>
      ) : (
        <DeviceStatusBar className={styles.nativeStatus} />
      )}
      <div className={styles.nativeNav}>
        {android ? (
          <ArrowLeft size={22} />
        ) : (
          <span>
            <ChevronLeft size={20} /> 列表
          </span>
        )}
        <b>购物清单</b>
        {android ? <MoreVertical size={22} /> : <span>完成</span>}
      </div>
      <div className={styles.nativeContent}>
        {android ? (
          <h4>周日晚餐</h4>
        ) : (
          <>
            <span className={styles.nativeEyebrow}>购物清单</span>
            <h4>周日晚餐</h4>
          </>
        )}
        <p>备齐美好一夜所需的一切。</p>
        <div className={styles.nativeSegments}>
          <span>
            待买 <b>4</b>
          </span>
          <span>
            篮中 <b>2</b>
          </span>
        </div>
        <div className={styles.nativeList}>
          {[
            ["樱桃番茄", "250 克", false],
            ["新鲜马苏里拉", "2 个", false],
            ["酸面包", "1 条", false],
            ["罗勒", "1 束", false],
            ["橄榄油", "3 汤匙", true],
            ["海盐", "1 撮", true],
          ].map(([name, amount, checked]) => (
            <div key={String(name)} className={styles.nativeRow}>
              <i data-checked={checked || undefined}>
                {checked && <Check size={14} strokeWidth={3} />}
              </i>
              <span style={checked ? { textDecoration: "line-through", opacity: 0.55 } : undefined}>
                {name}
              </span>
              <small>{amount}</small>
            </div>
          ))}
        </div>
        <div className={styles.nativeReminder}>
          <div>
            <strong>提醒我</strong>
            <small>当我到达商店时</small>
          </div>
          <span className={styles.nativeSwitch}>
            <i />
          </span>
        </div>
        <div className={styles.nativeAdd}>
          <Plus size={20} /> 添加商品
        </div>
      </div>
      <div className={styles.nativeHome} />
    </div>
  );
}
export function NativeIllustration() {
  return (
    <div className={`${styles.wideScene} ${devices.devices} ${ui.ui}`}>
      <div className={styles.platformLabels}>
        <span>
          <AppleLogo className={styles.appleMark} /> iOS <small>Cupertino</small>
        </span>
        <span>
          <AndroidLogo size={20} weight="fill" /> Android <small>Material 3</small>
        </span>
      </div>
      {[false, true].map((android) => (
        <div
          key={String(android)}
          className={`${styles.nativeDevice} ${android ? styles.pixel : styles.iphone}`}
        >
          <div className={android ? styles.pixelFrame : "device device-iphone-14-pro"}>
            <div className="device-frame">
              <div className={`device-screen ${styles.phoneDisplay}`}>
                <NativeScreen android={android} />
              </div>
            </div>
            {android ? (
              <div className={styles.pixelCamera} />
            ) : (
              <>
                <div className="device-stripe" />
                <div className="device-header" />
                <div className="device-sensors" />
                <div className="device-btns" />
                <div className="device-power" />
              </>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
