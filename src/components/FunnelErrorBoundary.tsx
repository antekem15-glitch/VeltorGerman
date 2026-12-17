import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, Mail } from 'lucide-react';
import { OFFER_BUSINESS } from '../config/offerData';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export default class FunnelErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('[48h-Funnel-ErrorBoundary]', {
      name: error.name,
      stack: info.componentStack?.slice(0, 300),
    });
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div id="check" className="rounded-sm border border-error bg-surface p-6 text-ink">
          <div className="flex items-center gap-2 text-error">
            <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden="true" />
            <h2 className="text-base font-bold">Das Anfrageformular konnte kurz nicht geladen werden</h2>
          </div>
          <p className="mt-2 text-sm text-body">
            Kein Problem — schreib uns einfach kurz deine Branche direkt per E-Mail:
          </p>
          <a
            href={OFFER_BUSINESS.emailHref}
            className="mt-4 inline-flex min-h-[48px] items-center gap-2 rounded-sm bg-cta px-5 text-sm font-bold text-on-cta"
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            <span>{OFFER_BUSINESS.email}</span>
          </a>
        </div>
      );
    }
    return this.props.children;
  }
}
