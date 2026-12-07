import { SectionHeader } from "../../components/SectionHeader/SectionHeader";
import { TweetWall } from "../../components/TweetWall/TweetWall";
import styles from "./TweetWallSection.module.css";
import { TweetWallStats } from "./TweetWallStats";

/** Full-width social proof — not wrapped in the BuildChat card; sits on the home content band. */
export function TweetWallSection() {
  return (
    <section className={styles.section} aria-label="开发者在 X 上的评价">
      <div className={styles.header}>
        <SectionHeader title="数千名开发者的信赖之选">
          <TweetWallStats />
        </SectionHeader>
      </div>
      <TweetWall />
    </section>
  );
}
