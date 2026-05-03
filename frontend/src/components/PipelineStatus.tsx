interface Props {
  currentStep: string;
  message: string;
  attempt?: number;
}

const STEPS = [
  { id: 'analyzing', label: 'Analyzing Intent' },
  { id: 'generating', label: 'Generating Code' },
  { id: 'validating', label: 'Validating' },
  { id: 'correcting', label: 'Self-Correcting' },
  { id: 'done', label: 'Ready' },
];

const STEP_ORDER = ['analyzing', 'generating', 'validating', 'correcting', 'done'];

function getStepIndex(step: string): number {
  const idx = STEP_ORDER.indexOf(step);
  return idx === -1 ? -1 : idx;
}

export function PipelineStatus({ currentStep, message, attempt }: Props) {
  const activeIdx = getStepIndex(currentStep);

  return (
    <div className="rounded-xl p-4 border border-gray-800" style={{ backgroundColor: '#1a1d27' }}>
      <h3 className="text-sm font-semibold text-gray-300 mb-4">Pipeline Status</h3>
      <div className="flex flex-col gap-3">
        {STEPS.map((step, i) => {
          const isDone = currentStep === 'done' ? true : i < activeIdx;
          const isActive = step.id === currentStep;

          const hideCorrect = step.id === 'correcting' && currentStep !== 'correcting' && !isDone;
          if (hideCorrect) return null;

          return (
            <div key={step.id} className="flex items-start gap-3">
              <div className="flex flex-col items-center">
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 transition-all ${
                    isDone
                      ? 'bg-[#2C6AFE]'
                      : isActive
                      ? 'bg-[#2C6AFE] animate-pulse'
                      : 'bg-gray-700'
                  }`}
                >
                  {isDone ? (
                    <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <div className={`w-2 h-2 rounded-full ${isActive ? 'bg-white' : 'bg-gray-500'}`} />
                  )}
                </div>
                {i < STEPS.length - 1 && (
                  <div className={`w-0.5 h-4 mt-1 ${isDone ? 'bg-[#2C6AFE]' : 'bg-gray-700'}`} />
                )}
              </div>
              <div className="pb-1">
                <p className={`text-sm font-medium ${isDone ? 'text-white' : isActive ? 'text-white' : 'text-gray-500'}`}>
                  {step.label}
                  {step.id === 'correcting' && attempt !== undefined && isActive && (
                    <span className="ml-2 text-xs text-yellow-400">attempt {attempt}/3</span>
                  )}
                </p>
                {isActive && message && (
                  <p className="text-xs text-gray-400 mt-0.5">{message}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
