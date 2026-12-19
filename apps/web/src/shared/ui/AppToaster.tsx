import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import { Toaster } from 'sonner';

export function AppToaster() {
  return (
    <Toaster
      position="bottom-right"
      closeButton
      visibleToasts={4}
      gap={10}
      duration={4200}
      offset={16}
      mobileOffset={{ bottom: 76, left: 12, right: 12 }}
      icons={{
        success: (
          <CheckCircle2
            className="mt-0.5 h-4 w-4 shrink-0 text-espresso"
            aria-hidden="true"
          />
        ),
        error: (
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-rosewood"
            aria-hidden="true"
          />
        ),
        info: (
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-champagne"
            aria-hidden="true"
          />
        ),
      }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            'mbf-toast relative flex w-full items-start gap-3 rounded-lg border border-border-warm bg-cream px-4 py-3.5 pr-9 font-sans text-sm text-espresso shadow-sm',
          icon: 'mt-0.5 shrink-0',
          content: 'min-w-0 flex-1',
          title: 'font-sans text-sm font-semibold leading-[1.3] text-espresso',
          description: 'mt-0.5 font-sans text-xs font-normal leading-[1.45] text-taupe',
          closeButton:
            'absolute left-auto right-2.5 top-2.5 inline-flex h-6 w-6 items-center justify-center rounded-md border border-border-warm bg-cream text-taupe transition-[color,border-color,transform] duration-150 hover:border-rosewood hover:text-espresso active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood cursor-pointer',
          success: 'border-champagne/80 bg-cream text-espresso',
          error: 'border-rosewood/45 bg-blush-100 text-espresso',
          info: 'border-border-warm bg-sand text-espresso',
        },
      }}
    />
  );
}
