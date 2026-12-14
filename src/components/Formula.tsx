import katex from 'katex';

export default function Formula({ tex }: { tex: string }) {
  return <div dir="ltr" dangerouslySetInnerHTML={{ __html: katex.renderToString(tex, { displayMode: true }) }} />;
}
