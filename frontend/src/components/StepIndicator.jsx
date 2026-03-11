export default function StepIndicator({ currentStep }) {
  const steps = [
    { number: 1, label: 'Upload' },
    { number: 2, label: 'Details' },
    { number: 3, label: 'Report' },
  ];

  return (
    <div className="steps" role="navigation" aria-label="Progress">
      {steps.map((step, i) => {
        const isDone = currentStep > step.number;
        const isActive = currentStep === step.number;
        let className = 'step';
        if (isDone) className += ' done';
        else if (isActive) className += ' active';

        return (
          <div key={step.number} className={className}>
            <span className="step-number" aria-current={isActive ? 'step' : undefined}>
              {isDone ? (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
              ) : (
                step.number
              )}
            </span>
            <span className="step-label">{step.label}</span>
            {i < steps.length - 1 && <div className="step-connector" />}
          </div>
        );
      })}
    </div>
  );
}
