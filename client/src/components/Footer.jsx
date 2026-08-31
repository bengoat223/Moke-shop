export default function Footer() {
  return (
    <footer className="mt-auto border-t border-gray-100 bg-primary-dark text-white">
      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-accent">
              Government Warning
            </h3>
            <p className="text-xs leading-relaxed text-text-muted">
              This product contains cannabis, a Schedule I substance under federal law.
              Keep out of reach of children. Cannabis can impair concentration, coordination,
              and judgment. Do not operate a vehicle or machinery under the influence of cannabis.
            </p>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-accent">
              Legal Notice
            </h3>
            <p className="text-xs leading-relaxed text-text-muted">
              For use by adults 21 and older. Keep away from minors. Possession and use of
              cannabis is subject to state and local laws. Check your local jurisdiction for
              current regulations.
            </p>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-accent">
              About This Project
            </h3>
            <p className="text-xs leading-relaxed text-text-muted">
              This is a school project. No real products are sold or distributed.
              All transactions are simulated for educational purposes only.
            </p>
            <p className="mt-2 font-mono text-xs text-accent/80">
              Dispensary License #: DISP-2024-SCHOOL-001 (MOCK)
            </p>
          </div>
        </div>

        <div className="mt-8 border-t border-white/10 pt-4 text-center text-xs text-text-muted">
          &copy; 2024 W-Shop. All rights reserved. This is a mock dispensary for educational use.
        </div>
      </div>
    </footer>
  );
}