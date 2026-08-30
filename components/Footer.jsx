import YoutubeIcon from './YoutubeIcon';

const Footer = () => {
  const containerStyle = { maxWidth: '1280px', width: '100%', marginLeft: 'auto', marginRight: 'auto' };

  return (
    <footer
      className="w-full bg-transparent"
      style={{ borderTop: '1px solid rgba(107,26,26,0.1)' }}
    >
      {/* Main Footer Content */}
      <div
        style={{ ...containerStyle, paddingTop: '4rem', paddingBottom: '3rem' }}
        className="px-6 sm:px-10 lg:px-16"
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '3rem' }}>
          {/* Brand Column */}
          <div style={{ maxWidth: '360px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '0.5rem',
                  background: '#6B1A1A',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.25rem',
                  fontWeight: '700',
                }}
                className="font-serif"
              >
                V
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', lineHeight: '1.2' }}>
                <span
                  className="font-serif font-bold text-[#4A1010]"
                  style={{ fontSize: '1.25rem' }}
                >
                  Vibe with Krishna
                </span>
                <span
                  className="font-sans font-semibold text-[#C07A2B]"
                  style={{ fontSize: '9px', letterSpacing: '0.18em', textTransform: 'uppercase' }}
                >
                  SACRED SOUNDS
                </span>
              </div>
            </div>
            <p
              className="font-sans text-[#6B5D5D]"
              style={{ fontSize: '0.85rem', lineHeight: '1.7' }}
            >
              Spreading the divine essence of Krishna through sacred melodies and lyrics. Join our community of seekers.
            </p>
          </div>

          {/* Navigation Links */}
          <div style={{ display: 'flex', gap: '4rem', flexWrap: 'wrap' }}>
            {/* Explore */}
            <div>
              <span
                className="font-sans font-semibold text-[#C07A2B]"
                style={{ fontSize: '11px', letterSpacing: '0.18em', textTransform: 'uppercase', display: 'block', marginBottom: '1rem' }}
              >
                EXPLORE
              </span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                <a href="/" className="font-sans text-[#6B5D5D] hover:text-[#4A1010] transition-colors" style={{ fontSize: '0.85rem' }}>Discover</a>
                <a href="/#lyrics" className="font-sans text-[#6B5D5D] hover:text-[#4A1010] transition-colors" style={{ fontSize: '0.85rem' }}>Lyrics</a>
                <a href="https://youtube.com/@vibewithkrishna-z4z" target="_blank" rel="noreferrer" className="font-sans text-[#6B5D5D] hover:text-[#4A1010] transition-colors" style={{ fontSize: '0.85rem' }}>YouTube</a>
              </div>
            </div>

            {/* Connect */}
            <div>
              <span
                className="font-sans font-semibold text-[#C07A2B]"
                style={{ fontSize: '11px', letterSpacing: '0.18em', textTransform: 'uppercase', display: 'block', marginBottom: '1rem' }}
              >
                CONNECT
              </span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                <a
                  href="https://youtube.com/@vibewithkrishna-z4z"
                  target="_blank"
                  rel="noreferrer"
                  className="font-sans text-[#6B5D5D] hover:text-[#4A1010] transition-colors"
                  style={{ fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                >
                  <YoutubeIcon size={16} />
                  <span>YouTube Channel</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Copyright Bar */}
      <div
        style={{ ...containerStyle, paddingTop: '1.5rem', paddingBottom: '1.5rem', borderTop: '1px solid rgba(107,26,26,0.05)', textAlign: 'center' }}
        className="px-6 sm:px-10 lg:px-16"
      >
        <p className="font-sans text-[#9B8B8B]" style={{ fontSize: '0.75rem' }}>
          © 2026 Vibe with Krishna · Dedicating every verse to the Divine
        </p>
      </div>
    </footer>
  );
};

export default Footer;
