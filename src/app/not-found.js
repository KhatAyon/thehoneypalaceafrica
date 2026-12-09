import Link from 'next/link';
import Bee404Animation from '@/components/Bee404Animation';
import styles from './not-found.module.css';

export const metadata = {
  title: '404 — Page Not Found | The Honey Palace Africa',
};

export default function NotFound() {
  return (
    <section className={styles.wrapper} aria-label="404 Page Not Found">
      <div className={styles.stage}>
        <Bee404Animation />
      </div>

      <div className={styles.actions}>
        <p className={styles.subtitle}>
          Page not found — let&apos;s get you back home.
        </p>
        <Link href="/" className={styles.cta}>
          <span>Go to Home</span>
          <span className={styles.arrow} aria-hidden="true">&rarr;</span>
        </Link>
      </div>
    </section>
  );
}
