import Link from 'next/link';
import styles from './not-found.module.css';

export const metadata = {
  title: 'Page Not Found | The Honey Palace Africa',
};

export default function NotFound() {
  return (
    <section className={styles.wrapper} aria-labelledby="not-found-title">
      <div className={styles.stage}>
        <span className={styles.watermark} aria-hidden="true">
          404
        </span>

        <div className={styles.content}>
          <h1 id="not-found-title" className={styles.title}>
            Page not found
          </h1>
          <p className={styles.description}>
            The page you are looking for doesn&apos;t exist or has been moved.
          </p>
          <Link href="/" className={styles.cta}>
            <span>Go to Home</span>
            <span className={styles.arrow} aria-hidden="true">&rarr;</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
