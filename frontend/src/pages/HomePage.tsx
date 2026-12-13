import { Link } from 'react-router-dom'

const features = [
	{
		number: '01',
		title: 'Understand every incident',
		text: 'Gemini analyzes incident descriptions, extracts category, priority, severity, components and urgency, and returns structured evidence-ready recommendations.',
	},
	{
		number: '02',
		title: 'Retrieve private organizational knowledge',
		text: 'Documents are extracted, chunked and embedded with MiniLM, then retrieved through tenant-filtered pgvector and pgvector. Every result stays inside the correct organization.',
	},
	{
		number: '03',
		title: 'Detect patterns and operational risk',
		text: 'Recurring incidents, unusual volume, SLA deadlines and high-risk tickets are grouped and surfaced before they become major operational problems.',
	},
	{
		number: '04',
		title: 'Assist agents through resolution',
		text: 'Agents receive RCA, similar resolved incidents, routing suggestions, reply drafts, resolution confidence and post-mortem support inside the incident workflow.',
	},
]

const workflow = [
	['1', 'Create or describe', 'A requester submits a ticket or describes an issue through the conversational or voice interface.'],
	['2', 'Analyze intelligently', 'The platform validates, embeds and retrieves tenant-specific evidence using MiniLM, pgvector and Gemini.'],
	['3', 'Recommend responsibly', 'Classification, RCA and routing remain advisory until a qualified user approves or edits the result.'],
	['4', 'Resolve and learn', 'Verified resolutions update history, knowledge drafts and future recommendation quality without trusting unverified AI output.'],
]

export function HomePage() {
	return (
		<main className="min-h-screen bg-[#FAFAFA] text-[#111827]">
			<header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
				<Link to="/" className="flex items-center gap-3 text-lg font-semibold text-[#111827]">
					<span className="grid size-10 place-items-center rounded-xl bg-[#1D4ED8] text-white font-black">I</span>
					IncidentSense
				</Link>
				<nav className="flex items-center gap-3">
					<a href="#features" className="hidden text-sm text-[#4B5563] sm:block">Features</a>
					<a href="#how-it-works" className="hidden text-sm text-[#4B5563] sm:block">How it works</a>
					<Link to="/login" className="rounded-xl border border-[#E4E4E7] bg-white px-4 py-2.5 text-sm font-semibold text-[#111827]">Sign in</Link>
				</nav>
			</header>

			<section className="mx-auto grid max-w-7xl items-center gap-12 px-6 pb-20 pt-16 lg:grid-cols-[1.15fr_.85fr] lg:pt-24">
				<div>
					<div className="mb-5 inline-flex rounded-full border border-[#2A2E37] bg-[#181A20] px-4 py-1.5 text-sm font-medium text-[#D4D4D8]">
						AI-native multi-tenant incident intelligence
					</div>
					<h1 className="max-w-4xl text-5xl font-semibold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
						Understand incidents. Predict risk. Resolve faster.
					</h1>
					<p className="mt-7 max-w-2xl text-lg font-medium leading-8 text-[#4B5563] sm:text-xl">
						IncidentSense helps support teams classify incidents, retrieve verified knowledge, find recurring patterns and guide resolution with evidence-based AI assistance.
					</p>
					<div className="mt-9 flex flex-wrap gap-3">
						<Link to="/login" className="rounded-xl bg-[#4F46E5] px-6 py-3.5 font-semibold text-white shadow-sm">Explore the demo</Link>
						<a href="#how-it-works" className="rounded-xl border border-[#E4E4E7] bg-white px-6 py-3.5 font-semibold text-[#111827]">See how it works</a>
					</div>
				</div>

				<div className="relative rounded-3xl border border-[#E4E4E7] bg-white p-5 shadow-[0_16px_50px_rgba(17,24,39,0.08)]">
					<div className="rounded-2xl border border-[#E4E4E7] bg-[#FAFAFA] p-5">
						<div className="flex items-center justify-between border-b border-[#E4E4E7] pb-4">
							<div><div className="text-xs uppercase tracking-widest text-[#3730A3]">Live incident</div><div className="mt-1 font-semibold text-[#111827]">SD-00002 · Database timeout</div></div>
							<span className="rounded-full bg-[#FEE2E2] px-3 py-1 text-xs font-semibold text-[#B91C1C]">Urgent</span>
						</div>
						<div className="mt-5 grid grid-cols-3 gap-3">
							<div className="rounded-xl border border-[#E4E4E7] bg-white p-3"><div className="text-xs text-[#4B5563]">SLA risk</div><div className="mt-1 text-lg font-semibold text-[#B45309]">High</div></div>
							<div className="rounded-xl border border-[#E4E4E7] bg-white p-3"><div className="text-xs text-[#4B5563]">Similar cases</div><div className="mt-1 text-lg font-semibold text-[#111827]">8 found</div></div>
							<div className="rounded-xl border border-[#E4E4E7] bg-white p-3"><div className="text-xs text-[#4B5563]">Evidence</div><div className="mt-1 text-lg font-semibold text-[#166534]">Verified</div></div>
						</div>
						<div className="mt-5 rounded-xl border border-[#C7D2FE] bg-[#EEF2FF] p-4">
							<div className="text-xs font-semibold uppercase tracking-wider text-[#3730A3]">AI Agent Assist</div>
							<p className="mt-2 text-sm leading-6 text-[#4B5563]">Check connection pool limits, inspect long-running reports and compare this incident with the three most recent resolved database timeouts.</p>
						</div>
					</div>
				</div>
			</section>

			<section id="features" className="border-y border-[#E4E4E7] bg-white">
				<div className="mx-auto max-w-7xl px-6 py-20">
					<div className="max-w-2xl"><div className="text-sm font-semibold uppercase tracking-widest text-[#3730A3]">Platform capabilities</div><h2 className="mt-3 text-4xl font-semibold text-[#111827]">More than ticket management</h2></div>
					<div className="mt-10 grid gap-px overflow-hidden rounded-3xl border border-[#E4E4E7] bg-[#E4E4E7] md:grid-cols-2">
						{features.map((feature) => (
							<article key={feature.number} className="bg-white p-7 sm:p-9"><div className="text-sm font-semibold text-[#3730A3]">{feature.number}</div><h3 className="mt-4 text-xl font-semibold text-[#111827]">{feature.title}</h3><p className="mt-3 leading-7 text-[#4B5563]">{feature.text}</p></article>
						))}
					</div>
				</div>
			</section>

			<section id="how-it-works" className="mx-auto max-w-7xl px-6 py-20">
				<div className="max-w-2xl"><div className="text-sm font-semibold uppercase tracking-widest text-[#3730A3]">How it works</div><h2 className="mt-3 text-4xl font-semibold text-[#111827]">From symptom to verified resolution</h2></div>
				<div className="mt-10 grid gap-4 lg:grid-cols-4">
					{workflow.map(([number, title, text]) => (
						<article key={number} className="rounded-2xl border border-[#E4E4E7] bg-white p-6 shadow-sm"><div className="grid size-10 place-items-center rounded-full bg-[#EEF2FF] font-bold text-[#3730A3]">{number}</div><h3 className="mt-5 font-semibold text-[#111827]">{title}</h3><p className="mt-3 text-sm leading-6 text-[#4B5563]">{text}</p></article>
					))}
				</div>
			</section>

			<section className="mx-auto max-w-7xl px-6 pb-20">
				<div className="grid gap-6 rounded-3xl border border-[#C7D2FE] bg-[#EEF2FF] p-8 lg:grid-cols-[1fr_auto] lg:items-center">
					<div><div className="text-sm font-semibold text-[#3730A3]">Demo workspace</div><h2 className="mt-2 text-3xl font-semibold text-[#111827]">See the complete incident workflow</h2><p className="mt-3 text-[#4B5563]">Sign in with demo-admin@incidentsense.local / StrongPass123!</p></div>
					<Link to="/login" className="rounded-xl bg-[#1D4ED8] px-6 py-3.5 text-center font-semibold text-white">Open application</Link>
				</div>
			</section>

			<footer className="border-t border-[#E4E4E7] px-6 py-8 text-center text-sm text-[#4B5563]">IncidentSense · AI-native incident intelligence</footer>
		</main>
	)
}
