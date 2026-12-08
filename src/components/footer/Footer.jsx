import './Footer.css';

const LINKS = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/adi-sasportas-969224427' },
  { label: 'GitHub', href: 'https://github.com/adisasportas/donation-matching-platform' },
];

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <p className="copyright">&copy; {year} Adi Sasportas & Gal Katzav. All rights reserved.</p>
      <div className="link-container">
        {LINKS.map(({ label, href }) => (
          <a
            key={label}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-link"
          >
            {label}
          </a>
        ))}
      </div>
    </footer>
  );
};

export default Footer;
