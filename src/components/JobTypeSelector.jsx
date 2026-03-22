import { useState } from 'react'
import { Briefcase, Code, Users, TrendingUp, Shield, Palette, ArrowRight } from 'lucide-react'

function JobTypeSelector({ onSelectJobType }) {
  const [selectedType, setSelectedType] = useState(null)
  const userName = localStorage.getItem('userName') || 'User'

  const jobTypes = [
    {
      id: 'technical',
      name: 'Technical',
      icon: Code,
      gradient: 'from-blue-500 to-cyan-400',
      description: 'Software Engineering, Data Science, DevOps',
    },
    {
      id: 'business',
      name: 'Business',
      icon: Briefcase,
      gradient: 'from-indigo-500 to-blue-400',
      description: 'Product Management, Strategy, Analysis',
    },
    {
      id: 'hr',
      name: 'HR & People',
      icon: Users,
      gradient: 'from-emerald-500 to-teal-400',
      description: 'Recruitment, People Ops, HR Management',
    },
    {
      id: 'marketing',
      name: 'Marketing',
      icon: TrendingUp,
      gradient: 'from-orange-500 to-amber-400',
      description: 'Digital Marketing, Content, Growth',
    },
    {
      id: 'security',
      name: 'Security',
      icon: Shield,
      gradient: 'from-slate-600 to-slate-400',
      description: 'Cybersecurity, InfoSec, Compliance',
    },
    {
      id: 'design',
      name: 'Design',
      icon: Palette,
      gradient: 'from-pink-500 to-rose-400',
      description: 'UI/UX Design, Product Design',
    }
  ]

  const handleStart = () => {
    if (selectedType) {
      localStorage.setItem('selectedJobType', selectedType)
      onSelectJobType(selectedType)
    }
  }

  return (
    <div className="min-h-screen relative overflow-hidden font-sans selection:bg-rose-100">
      {/* Background Atmosphere - managed by body but adding depth here */}
      <div className="absolute top-[-20%] right-[-10%] w-[800px] h-[800px] bg-rose-100/40 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-20%] left-[-10%] w-[800px] h-[800px] bg-blue-50/40 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="max-w-6xl mx-auto px-6 py-20 relative z-10 flex flex-col items-center">

        {/* Header */}
        <div className="text-center mb-16 space-y-4">
          <div className="inline-block px-4 py-1.5 rounded-full bg-white/40 border border-white/60 shadow-sm backdrop-blur-md mb-2">
            <span className="text-xs font-semibold text-slate-500 tracking-wider uppercase">Select Path</span>
          </div>
          <h1 className="text-5xl md:text-6xl font-semibold text-slate-800 tracking-tight">
            Welcome back, <span className="text-gradient hover:opacity-80 transition-opacity cursor-default">{userName}</span>
          </h1>
          <p className="text-xl text-slate-600/80 max-w-2xl mx-auto font-light leading-relaxed">
            Choose your interview focus area to begin your personalized AI coaching session.
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full mb-12">
          {jobTypes.map((type) => {
            const Icon = type.icon
            const isSelected = selectedType === type.id

            return (
              <button
                key={type.id}
                onClick={() => setSelectedType(type.id)}
                className={`group relative p-8 rounded-3xl border text-left transition-all duration-300 hover:-translate-y-1 ${isSelected
                  ? 'bg-white/90 backdrop-blur-xl border-rose-200 shadow-xl shadow-rose-900/5 ring-1 ring-rose-200'
                  : 'bg-white/40 backdrop-blur-lg border-white/50 hover:bg-white/60 hover:border-white shadow-lg shadow-slate-200/5'
                  }`}
              >
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${type.gradient} p-0.5 mb-6 group-hover:scale-105 transition-transform duration-300 shadow-md`}>
                  <div className="w-full h-full bg-white/90 backdrop-blur-sm rounded-[14px] flex items-center justify-center">
                    <Icon className="w-7 h-7 text-slate-700" />
                  </div>
                </div>

                <h3 className="text-xl font-semibold text-slate-800 mb-2 tracking-tight group-hover:text-rose-500 transition-colors">
                  {type.name}
                </h3>
                <p className="text-sm text-slate-500 leading-relaxed font-medium">
                  {type.description}
                </p>
              </button>
            )
          })}
        </div>

        {/* Start Button */}
        <div className={`fixed bottom-10 left-0 right-0 flex justify-center transition-all duration-500 ${selectedType ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0 pointer-events-none'}`}>
          <div className="glass-panel p-2 rounded-full flex items-center gap-4 pl-8 shadow-2xl bg-white/80 border-white/60">
            <span className="text-sm font-medium text-slate-600">
              Ready to begin?
            </span>
            <button
              onClick={handleStart}
              className="bg-slate-900 text-white px-8 py-3 rounded-full font-semibold text-sm hover:opacity-90 active:scale-95 transition-all flex items-center gap-2 group shadow-lg shadow-slate-900/20"
            >
              Start Session
              <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default JobTypeSelector