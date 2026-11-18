import React from 'react';
import styles from './akodee.module.css';

export default function Akodee() {
  return (
    <section className={styles.heroBanner}>
      <div className={styles.bannerOverlay} />

      <div className={styles.bannerContent}>
        <span className={styles.clubBadge}>
          MERLITeCH DEVELOPER COMMUNITY (AKODII)
        </span>

        <h1>WELCOME TO AKoDiI club</h1>

        <p className={styles.inspirationText}>
          Every great application, system, and breakthrough starts with a single line of code.
          Join a community of builders, problem-solvers, and innovators turning bold ideas into
          real-world software—one commit at a time.
        </p>

        <div className={styles.highlights}>
          <span>Build Real Projects</span>
          <span>•</span>
          <span>Peer Mentorship</span>
          <span>•</span>
          <span>Hackathons &amp; Challenges</span>
        </div>

        <button type="button" className={styles.joinBtn}>
          Join now
        </button>
      </div>
    </section>
  );
}
