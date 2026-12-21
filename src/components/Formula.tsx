import katex from 'katex';

export default function Formula({ tex }: { tex: string }) {
  return <div dir="ltr" className="max-w-full overflow-x-auto" dangerouslySetInnerHTML={{ __html: katex.renderToString(tex, { displayMode: true, strict: 'ignore' }) }} />;
}
