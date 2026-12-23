
import {ArrowDown,CircleArrowUp,CircleArrowDown} from 'lucide-react'
const Study = () => {
  // Replace these placeholder paths/URLs with your actual chart image URLs
  const comparisonCharts = [
    {
      title: 'R² Score Comparison',
      subtitle: 'Higher is better — variance explained across baseline models',
      src: '/assets/r2-comparison.png',
    },
    {
      title: 'RMSE Comparison',
      subtitle: 'Lower is better — penalizes large fare prediction errors',
      src: '/assets/rmse-comparison.png',
    },
    {
      title: 'MAE Comparison',
      subtitle: 'Lower is better — average dollar error per trip',
      src: '/assets/mae-comparison.png',
    },
  ];

  const tunedChartUrl = '/assets/tuned-models-comparison.png';

  const keptFeatures = [
    { name: 'pickup', desc: 'Extracted hour of day, day of week, and rush-hour patterns.' },
    { name: 'passengers', desc: 'Number of passengers riding in the cab.' },
    { name: 'distance', desc: 'Trip distance in miles between pickup and dropoff.' },
    { name: 'pickup_zone & dropoff_zone', desc: 'NYC TLC taxi zones encoded with TargetEncoder.' },
    { name: 'pickup_borough & dropoff_borough', desc: 'NYC boroughs encoded with OneHotEncoder.' },
  ];

  const droppedFeatures = [
    {
      name: 'dropoff (timestamp)',
      reason: 'Unavailable before a ride finishes; including it would leak exact trip duration.',
    },
    {
      name: 'tip, tolls & total',
      reason: 'Post-trip payment components that directly reveal or leak the target fare.',
    },
    {
      name: 'payment & color',
      reason: 'Payment method (cash vs. card) and cab color do not determine base metered fare at booking time.',
    },
  ];

  return (
    <main className="flex-1 w-full max-w-6xl mx-auto p-4 sm:p-6 flex flex-col gap-8">
        <section className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-3">
                NYC Taxi Fare Case Study
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-2 max-w-3xl leading-relaxed">
                An end-to-end regression workflow built to estimate NYC taxi fares prior to pickup using
                spatial zone coordinates, trip distance, passenger count, and temporal traffic signals.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Source</p>
                    <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">Seaborn NYC Taxis</p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Dataset Size</p>
                    <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">6,433 Trips</p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Raw Columns</p>
                    <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">14 Features</p>
                </div>
                <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-400">Target Variable</p>
                    <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">fare ($ USD)</p>
                </div>
            </div>
        </section>
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="flex items-center gap-2.5 mb-4">
                    <CircleArrowUp className="text-emerald-500"/>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">Relevant Features</h2>
                </div>
                <div className="flex flex-col gap-3">
                    {keptFeatures.map((item) => (
                    <div key={item.name} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
                        <p className="text-xs font-bold font-mono text-emerald-700 dark:text-emerald-400">{item.name}</p>
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{item.desc}</p>
                    </div>
                    ))}
                </div>
            </div>
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="flex items-center gap-2.5 mb-4">
                    <CircleArrowDown className="text-rose-500"/>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">Irrelevant Features</h2>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                    To make realistic pre-ride predictions without data leakage, columns only known after a
                    trip ends were excluded:
                </p>
                <div className="flex flex-col gap-3">
                    {droppedFeatures.map((item) => (
                    <div key={item.name} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
                        <p className="text-xs font-bold font-mono text-rose-600 dark:text-rose-400">{item.name}</p>
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{item.reason}</p>
                    </div>
                    ))}
                </div>
            </div>
        </section>
        <section className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Model Pipeline</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-6">
                Custom feature engineering followed by parallel column transformations to prevent data
                leakage during cross-validation.
            </p>
            <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex flex-col items-center gap-3">
                <div className="px-5 py-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 shadow-xs text-center">
                    <p className="text-xs font-mono font-bold text-slate-900 dark:text-white">FeatureTransformer</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Extracts cyclical hour, day of week & rush-hour signals</p>
                </div>
                <ArrowDown className='text-slate-400'/>
                <div className="w-full p-4 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-white/60 dark:bg-slate-900/50">
                    <p className="text-center text-xs font-mono font-bold text-slate-700 dark:text-slate-300 mb-4">column_pipeline: ColumnTransformer</p>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {/* Numerical Pipeline */}
                        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col items-center gap-2">
                            <span className="text-xs font-mono font-bold text-amber-700 dark:text-amber-400">num_pipeline</span>
                            <div className="w-full py-2 px-3 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center text-xs font-mono">SimpleImputer</div>
                            <ArrowDown className='text-slate-400'/>
                            <div className="w-full py-2 px-3 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center text-xs font-mono">StandardScaler</div>
                        </div>
                        {/* Borough Categorical Pipeline */}
                        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col items-center gap-2">
                            <span className="text-xs font-mono font-bold text-amber-700 dark:text-amber-400">cat_pipeline</span>
                            <div className="w-full py-2 px-3 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center text-xs font-mono">SimpleImputer</div>
                            <ArrowDown className='text-slate-400'/>
                            <div className="w-full py-2 px-3 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center text-xs font-mono">OneHotEncoder</div>
                        </div>
                        {/* Zone Target-Encoded Pipeline */}
                        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col items-center gap-2">
                            <span className="text-xs font-mono font-bold text-amber-700 dark:text-amber-400">zone_cat_pipeline</span>
                            <div className="w-full py-2 px-3 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center text-xs font-mono">SimpleImputer</div>
                            <ArrowDown className='text-slate-400'/>
                            <div className="w-full py-2 px-3 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center text-xs font-mono">TargetEncoder</div>
                            <ArrowDown className='text-slate-400'/>
                            <div className="w-full py-2 px-3 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center text-xs font-mono">StandardScaler
                            </div>
                        </div>
                    </div>
                </div>
                <ArrowDown className='text-slate-400'/>
                <div className="px-6 py-3 rounded-xl bg-amber-400 text-slate-950 font-mono font-bold text-xs shadow-xs">GradientBoostingRegressor</div>
            </div>
        </section>
        <section className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Baseline Model Comparison</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-6">Six regression models benchmarked across R², RMSE, and MAE before hyperparameter tuning.</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {comparisonCharts.map((chart) => (
                    <div key={chart.title} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 flex flex-col gap-3">
                        <div>
                            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                                {chart.title}
                            </h3>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                                {chart.subtitle}
                            </p>
                        </div>
                        <div className="rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 bg-white">
                            <img src={chart.src} alt={chart.title} className="w-full h-auto object-contain"/>
                        </div>
                    </div>
                ))}
            </div>
        </section>
        <section className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
                <div>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white mt-1.5">
                        Final Selection
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
                        Random Forest and Gradient Boosting Regressor achieved the strongest baseline
                        scores and were selected for hyperparameter tuning to maximize accuracy and minimize
                        dollar error.
                    </p>
                </div>
                <div className="flex flex-wrap gap-2 shrink-0">
                    <span className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 text-slate-800 border border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700">
                        Random Forest
                    </span>
                    <span className="px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-400 text-slate-950 shadow-xs">
                        Gradient Boosting ★
                    </span>
                </div>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 flex flex-col items-center">
                <div className="w-full max-w-3xl rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 bg-white">
                    <img src={tunedChartUrl} alt="Tuned Random Forest vs Gradient Boosting Regressor Comparison" className="w-full h-auto object-contain"/>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 text-center">
                    Post-tuning performance comparison between Random Forest and Gradient Boosting
                    Regressor.
                </p>
            </div>
        </section>
    </main>
    )
}

export default Study;