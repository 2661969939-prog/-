import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '世界青年科学家峰会（World Young Scientist Summit）签约系统',
  description: '世界青年科学家峰会安全电子签约终端',
  metadataBase: new URL('https://world-youth-science-signing.iinshare.chatgpt.site'),
  openGraph: {
    title: '世界青年科学家峰会签约系统',
    description: '安全 · 极简 · 智能签约',
    images: ['/og.png'],
  },
  twitter: {
    card: 'summary_large_image',
    title: '世界青年科学家峰会签约系统',
    description: '安全 · 极简 · 智能签约',
    images: ['/og.png'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
