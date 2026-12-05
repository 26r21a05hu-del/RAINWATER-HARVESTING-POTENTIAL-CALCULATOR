import { GraduationCap, Users } from 'lucide-react';

const TEAM_MEMBERS = [
  { name: 'Thakur Pranav Singh', roll: '26R21A05JH' },
  { name: 'Rishivarun Goud', roll: '26R21A05HU' },
  { name: 'Ajay Goud', roll: '26R21A05JM' },
  { name: 'Siddu', roll: '26R21A05J3' },
];

export function AboutProject() {
  return (
    <div className="space-y-6">
      {/* Project Overview Header */}
      <section className="rounded-xl border border-[#DCE6DF] bg-white p-6 sm:p-8 dark:border-[#1E2F26] dark:bg-[#111C17]">
        <p className="text-xs font-medium text-[#15803D] dark:text-emerald-400">
          Engineering Micro-Project Documentation
        </p>
        <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
          Rainwater Harvesting Potential Calculator
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
          <strong>Project Theme:</strong> Estimation of rooftop rainwater collection potential using roof dimensions,
          rainfall levels, and surface characteristics.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-6 border-t border-[#DCE6DF] pt-6 md:grid-cols-2 dark:border-[#1E2F26]">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">Introduction</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Rapid urbanization and seasonal monsoon variability have increased pressure on municipal water supplies
              and groundwater tables. Rooftop rainwater harvesting captures clean precipitation directly from building
              roofs before surface runoff contamination occurs, turning existing roof structures into reliable
              decentralized water catchment assets.
            </p>
          </div>
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">Problem Statement</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Homeowners, institutions, and planners often lack a simple, transparent tool to convert roof dimensions,
              surface materials, and local rainfall records into actionable water volume, storage tank capacity, and
              preliminary budget figures without manual unit-conversion mistakes.
            </p>
          </div>
        </div>
      </section>

      {/* Objectives, Proposed System, Architecture, Methodology */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-[#DCE6DF] bg-white p-6 dark:border-[#1E2F26] dark:bg-[#111C17]">
          <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Objectives</h3>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <li>Provide accurate rooftop rainwater estimation from user-entered dimensions and rainfall depth.</li>
            <li>Account for surface-specific runoff efficiency across Metal/GI, Concrete (RCC), Clay Tile, and custom roofs.</li>
            <li>Eliminate feet-to-metres and centimetres-to-millimetres conversion errors automatically.</li>
            <li>Support historical city rainfall lookup, tank capacity sizing, preliminary cost estimation, and PDF/CSV reporting.</li>
          </ul>

          <h3 className="mt-6 font-display text-lg font-semibold text-slate-900 dark:text-white">
            Proposed System & Architecture
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            The application follows a modular full-stack architecture separating an independent TypeScript calculation
            engine from the responsive React UI. A Node.js/Express backend queries verified historical rainfall datasets
            from the Open-Meteo Archive API and validates calculations, while browser LocalStorage persists user
            scenarios and history offline.
          </p>
        </div>

        <div className="rounded-xl border border-[#DCE6DF] bg-white p-6 dark:border-[#1E2F26] dark:bg-[#111C17]">
          <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            Mathematical Model & Working Methodology
          </h3>
          <div className="mt-3 rounded-lg border border-[#DCE6DF] bg-[#F4FBF7] p-4 dark:border-[#22352B] dark:bg-[#0D1612]">
            <p className="font-mono text-base font-bold text-[#14532D] dark:text-emerald-400">V = A × R × C</p>
            <dl className="mt-2 space-y-1 text-xs text-slate-600 dark:text-slate-300">
              <div>
                <dt className="inline font-semibold">V:</dt>{' '}
                <dd className="inline">Harvestable rainwater volume in litres (1 mm over 1 m² = 1 litre)</dd>
              </div>
              <div>
                <dt className="inline font-semibold">A:</dt>{' '}
                <dd className="inline">Roof catchment area in square metres (Length × Width in m)</dd>
              </div>
              <div>
                <dt className="inline font-semibold">R:</dt>{' '}
                <dd className="inline">Rainfall depth in millimetres (annual total or single storm event)</dd>
              </div>
              <div>
                <dt className="inline font-semibold">C:</dt>{' '}
                <dd className="inline">Runoff coefficient (0.90 Metal/GI, 0.80 Concrete RCC, 0.75 Clay Tile)</dd>
              </div>
            </dl>
          </div>

          <h3 className="mt-5 font-display text-base font-semibold text-slate-900 dark:text-white">
            Applications, Limitations & Future Scope
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Suitable for residential homes, apartments, hostels, college campuses, agricultural sheds, and NGO water
            audits. Limitations include reliance on gross runoff coefficients without automatic first-flush deduction.
            Future enhancements include regional language support, native mobile apps, and IoT tank-level monitoring.
          </p>
        </div>
      </section>

      {/* Dedicated SWOC Analysis (Four Distinct Cards) */}
      <section aria-label="SWOC Analysis" className="space-y-4">
        <div>
          <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">SWOC Analysis</h3>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Structured evaluation of Strengths, Weaknesses, Opportunities, and Challenges.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-xl border border-emerald-200 bg-[#F3FBF6] p-5 dark:border-emerald-900/60 dark:bg-[#11241A]">
            <h4 className="font-display text-base font-bold text-[#14532D] dark:text-emerald-300">Strengths</h4>
            <ul className="mt-3 list-disc space-y-1.5 pl-4 text-sm text-slate-700 dark:text-slate-200">
              <li>Easy to use</li>
              <li>Quick water estimation</li>
              <li>Browser-based operation</li>
              <li>Considers roof surface type</li>
            </ul>
          </div>

          <div className="rounded-xl border border-amber-200 bg-[#FFFBF2] p-5 dark:border-amber-900/60 dark:bg-[#241E11]">
            <h4 className="font-display text-base font-bold text-amber-800 dark:text-amber-300">Weaknesses</h4>
            <ul className="mt-3 list-disc space-y-1.5 pl-4 text-sm text-slate-700 dark:text-slate-200">
              <li>Provides estimates rather than measured collection</li>
              <li>Requires reliable rainfall data</li>
              <li>Depends on user input</li>
              <li>Requires additional assumptions for tank sizing and cost estimation</li>
            </ul>
          </div>

          <div className="rounded-xl border border-sky-200 bg-[#F2F9FE] p-5 dark:border-sky-900/60 dark:bg-[#10212E]">
            <h4 className="font-display text-base font-bold text-[#0369A1] dark:text-sky-300">Opportunities</h4>
            <ul className="mt-3 list-disc space-y-1.5 pl-4 text-sm text-slate-700 dark:text-slate-200">
              <li>Automatic rainfall lookup</li>
              <li>Tank sizing</li>
              <li>Cost estimation</li>
              <li>Mobile application</li>
              <li>Local-language support</li>
            </ul>
          </div>

          <div className="rounded-xl border border-rose-200 bg-[#FFF5F5] p-5 dark:border-rose-900/60 dark:bg-[#261418]">
            <h4 className="font-display text-base font-bold text-rose-800 dark:text-rose-300">Challenges</h4>
            <ul className="mt-3 list-disc space-y-1.5 pl-4 text-sm text-slate-700 dark:text-slate-200">
              <li>Obtaining accurate local rainfall data</li>
              <li>Selecting suitable runoff coefficients</li>
              <li>Creating user awareness</li>
              <li>Testing against real roofs</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Project Team & Institution */}
      <section className="rounded-xl border border-[#DCE6DF] bg-white p-6 dark:border-[#1E2F26] dark:bg-[#111C17]">
        <div className="flex flex-col justify-between gap-4 border-b border-[#DCE6DF] pb-4 sm:flex-row sm:items-center dark:border-[#1E2F26]">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#EDF5EF] text-[#14532D] dark:bg-[#16291F] dark:text-emerald-400">
              <GraduationCap className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                MLR Institute of Technology, Hyderabad
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Department of Computer Science and Engineering · Class & Section: CSE-F · Project Mentor: Jadhav
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
            <Users className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
            <span>4 Team Members</span>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TEAM_MEMBERS.map((member, idx) => (
            <div
              key={member.roll}
              className="rounded-lg border border-[#DCE6DF] bg-[#FAFDFB] p-4 dark:border-[#22352B] dark:bg-[#15221B]"
            >
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Member 0{idx + 1}</p>
              <p className="mt-1 font-display text-sm font-semibold text-slate-900 dark:text-white">{member.name}</p>
              <p className="mt-1 font-mono text-xs text-[#0284C7] dark:text-sky-400">{member.roll}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
