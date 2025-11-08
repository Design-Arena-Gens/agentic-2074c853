import dynamic from 'next/dynamic';
import Head from 'next/head';

const GameRoot = dynamic(() => import('@/ui/GameRoot'), { ssr: false });

export default function Home() {
  return (
    <>
      <Head>
        <title>Open-World RPG</title>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
      </Head>
      <GameRoot />
    </>
  );
}
