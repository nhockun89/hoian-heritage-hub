import { footerData } from '../data/mockData';

export default function Footer() {
  return (
    <footer className="w-full rounded-t-3xl mt-section-gap bg-surface-container-high">
      <div className="px-margin-mobile md:px-margin-desktop py-16">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter">
          {/* Brand + socials + tags */}
          <div className="md:col-span-2 lg:col-span-1">
            <span className="font-headline text-2xl text-tertiary block mb-3">
              {footerData.brand}
            </span>
            <p className="text-sm text-on-surface-variant mb-6 max-w-xs leading-relaxed">
              {footerData.tagline}
            </p>

            <div className="flex flex-wrap gap-4 mb-8">
              {footerData.socials.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  onClick={(e) => e.preventDefault()}
                  className="text-sm text-on-surface-variant hover:text-tertiary transition-colors"
                >
                  {social.name}
                </a>
              ))}
            </div>

            <div>
              <h5 className="font-label uppercase tracking-widest text-on-surface-variant mb-3 text-xs font-bold">
                Popular Tags
              </h5>
              <div className="flex flex-wrap gap-2">
                {footerData.popularTags.map((tag) => (
                  <a
                    key={tag}
                    href="#"
                    onClick={(e) => e.preventDefault()}
                    className="px-3 py-1 rounded-full text-xs border border-outline/30 text-on-surface-variant hover:text-tertiary hover:border-tertiary transition-all"
                  >
                    {tag}
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Buckets 1-2 */}
          <div>
            {footerData.buckets.slice(0, 2).map((bucket) => (
              <div key={bucket.title} className="mb-8 last:mb-0">
                <h5 className="font-label uppercase tracking-widest text-on-surface-variant mb-4 text-xs font-bold">
                  {bucket.title}
                </h5>
                <ul className="space-y-3">
                  {bucket.links.map((link) => (
                    <li key={link}>
                      <a
                        href="#"
                        onClick={(e) => e.preventDefault()}
                        className="text-sm text-on-surface hover:text-tertiary transition-colors"
                      >
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Buckets 3-5 */}
          <div>
            {footerData.buckets.slice(2).map((bucket) => (
              <div key={bucket.title} className="mb-8 last:mb-0">
                <h5 className="font-label uppercase tracking-widest text-on-surface-variant mb-4 text-xs font-bold">
                  {bucket.title}
                </h5>
                <ul className="space-y-3">
                  {bucket.links.map((link) => (
                    <li key={link}>
                      <a
                        href="#"
                        onClick={(e) => e.preventDefault()}
                        className="text-sm text-on-surface hover:text-tertiary transition-colors"
                      >
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Plan + Contact */}
          <div>
            <div className="mb-8">
              <h5 className="font-label uppercase tracking-widest text-on-surface-variant mb-4 text-xs font-bold">
                Plan
              </h5>
              <ul className="space-y-3">
                {footerData.plan.map((link) => (
                  <li key={link}>
                    <a
                      href="#"
                      onClick={(e) => e.preventDefault()}
                      className="text-sm text-on-surface hover:text-tertiary transition-colors"
                    >
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h5 className="font-label uppercase tracking-widest text-on-surface-variant mb-4 text-xs font-bold">
                Contact
              </h5>
              <ul className="space-y-3">
                {footerData.contact.map((item) => (
                  <li
                    key={item.text}
                    className="flex items-start gap-2 text-sm text-on-surface-variant"
                  >
                    <span className="material-symbols-outlined text-base mt-0.5">
                      {item.icon}
                    </span>
                    {item.text}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Copyright bar */}
      <div className="px-margin-mobile md:px-margin-desktop py-6 border-t border-outline/10">
        <div className="max-w-7xl mx-auto">
          <p className="text-xs text-on-surface-variant">
            {footerData.copyright}
          </p>
        </div>
      </div>
    </footer>
  );
}
