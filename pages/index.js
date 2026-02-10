import Head from 'next/head';
import Gallery from '../components/Gallery';
import Header from '../components/Header';
import { isConfigured, listPhotos } from '../lib/cloudinary';

export default function Home({ photos }) {
  return (
    <>
      <Head>
        <title>Hang Chen</title>
        <meta
          name="description"
          content="Photography portfolio of Hang Chen."
        />
        <link rel="canonical" href="/" />
      </Head>
      <Header />
      <main className="min-h-screen bg-gray-50 px-8 py-16">
        <Gallery photos={photos} />
      </main>
    </>
  );
}

export async function getServerSideProps(context) {
  const category = context.query?.category || null;
  if (isConfigured) {
    try {
      const photos = await listPhotos({
        max: 60,
        folder: process.env.CLOUDINARY_FOLDER,
        tag: category,
      });
      return { props: { photos } };
    } catch (e) {
      console.warn(
        'Cloudinary fetch failed, falling back to samples:',
        e?.message || e
      );
    }
  }

  return {
    props: { photos: [] },
  };
}
