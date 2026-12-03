type PageIntroProps = { eyebrow: string; title: string; lede: string };

export default function PageIntro({ eyebrow, title, lede }: PageIntroProps) {
  return (
    <header className="page-intro reveal">
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="display">{title}</h1>
      <p className="lede">{lede}</p>
    </header>
  );
}