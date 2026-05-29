import React from 'react';
import { Users, Brain, Smartphone, Globe, Layout, Trophy } from 'lucide-react';

const WhyChooseUs = () => {
    const roadmap = [
        { phase: "Ph 1", title: "Community Forum", desc: "Peer feedback & networking.", icon: <Users className="w-4 h-4" /> },
        { phase: "Ph 1", title: "Founder Dashboard", desc: "Track scores and iterations.", icon: <Layout className="w-4 h-4" /> },
        { phase: "Ph 2", title: "Advanced ML", desc: "Smarter demand forecasting.", icon: <Brain className="w-4 h-4" /> },
        { phase: "Ph 2", title: "Live Intelligence", desc: "Real-time market trend data.", icon: <Globe className="w-4 h-4" /> },
        { phase: "Ph 3", title: "Mobile Apps", desc: "Validate ideas on the go.", icon: <Smartphone className="w-4 h-4" /> },
        { phase: "Ph 3", title: "Expert Access", desc: "Mentor & investor matching.", icon: <Trophy className="w-4 h-4" /> }
    ];

    return (
        <section className="py-8 bg-gray-50 border-y border-gray-100 font-sans">
            <div className="max-w-4xl mx-auto px-4">
                <div className="text-center mb-6">
                    <h2 className="text-xl font-bold text-gray-900">Why IdeaValidator?</h2>
                    <p className="text-xs text-gray-500 mt-1 uppercase tracking-widest font-semibold">The Future of Validation</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {roadmap.map((item, i) => (
                        <div key={i} className="bg-white p-3 rounded-lg border border-gray-200 shadow-sm flex flex-col gap-2 transition-all hover:border-blue-200">
                            <div className="flex items-center justify-between">
                                <div className="p-1.5 bg-blue-50 text-blue-600 rounded-md">
                                    {item.icon}
                                </div>
                                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-gray-100 text-gray-500 uppercase">
                                    {item.phase}
                                </span>
                            </div>
                            <div>
                                <h3 className="text-sm font-bold text-gray-800 leading-none">{item.title}</h3>
                                <p className="text-[11px] text-gray-500 mt-1 leading-tight">{item.desc}</p>
                            </div>
                        </div>
                    ))}
                </div>
                <div className="mt-6 text-center">
                    <p className="text-[10px] text-gray-400 italic">Phase-driven ecosystem for high-growth potential founders.</p>
                </div>
            </div>
        </section>
    );
};

export default WhyChooseUs;
