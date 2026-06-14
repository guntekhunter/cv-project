"use client";

import React, { useEffect, useState, useRef } from "react";
import { TemplateConfig, SectionConfig, ElementStyles } from "@/types/template";
import { CVData } from "@/types/cv-data";
import TemplateRenderer from "@/app/template-engine/TemplateRenderer";
import { getTemplates, createTemplate, updateTemplate } from "@/app/fetch/template/fetch";
import axios from "axios";
import html2canvas from "html2canvas";

// Mock CV data to show live in preview
const mockCVData: CVData = {
  biodata: {
    id: 1,
    cv_id: 999,
    name: "ADITYA NUGRAHA",
    job_title: "Full Stack Engineer",
    professional_summary: "Dynamic and detail-oriented Software Engineer with over 5 years of experience building scalable web applications and microservices. Proven track record of optimizing application performance and leading engineering teams to deliver robust software solutions.",
    no_hp: "+62 812-3456-7890",
    myemail: "aditya.nugraha@email.com",
    address: "Jakarta, Indonesia",
    photo: null,
  },
  socialMedias: [
    { id: 1, personal_data_id: 1, name: "LinkedIn", link_or_number: "linkedin.com/in/aditya-nugraha", order_index: 0 },
    { id: 2, personal_data_id: 1, name: "GitHub", link_or_number: "github.com/aditya-nugraha", order_index: 1 },
  ],
  educationHistory: [
    {
      id: 1,
      cv_id: 999,
      school_name: "Universitas Indonesia",
      school_address: "Depok",
      education_type: "universitas",
      major: "Teknik Informatika (S1)",
      ipk: "3.85 / 4.00",
      start_date: "2016-08-01",
      end_date: "2020-07-01",
      achievements: "• Lulus dengan predikat Cum Laude\n• Juara 1 Hackathon Nasional 2019",
      activities: "Ketua Himpunan Mahasiswa Teknik Komputer",
      order_index: 0,
    },
  ],
  jobs: [
    {
      id: 1,
      cv_id: 999,
      company_name: "Tech Solutions Corp",
      company_address: "Jakarta",
      job_name: "Senior Software Engineer",
      job_type: "Full-time",
      company_description: "A leading multinational technology consulting firm.",
      responsibility: "• Led development of a high-throughput payment gateway service, improving transaction speed by 30%.\n• Mentored 5 junior developers and established CI/CD best practices.\n• Architected migration of legacy monolith service to modern Next.js and Go microservices.",
      start_date: "2022-03-01",
      end_date: "Present",
      order_index: 0,
    },
    {
      id: 2,
      cv_id: 999,
      company_name: "StartUp Creative Labs",
      company_address: "Bandung",
      job_name: "Software Engineer",
      job_type: "Full-time",
      company_description: "Creative digital product agency.",
      responsibility: "• Developed and maintained 10+ client websites using React.js, Tailwind CSS, and Node.js.\n• Optimized database queries in PostgreSQL, reducing api latency by 25%.",
      start_date: "2020-08-01",
      end_date: "2022-02-01",
      order_index: 1,
    },
  ],
  organisations: [
    {
      id: 1,
      cv_id: 999,
      organisation_name: "Indonesia Dev Community",
      division: "Event Organizer & Speaker",
      address: "Jakarta",
      responsibility: "Organized monthly meetups for local web developers, gathering 200+ active participants per event.",
      start_date: "2021-01-01",
      end_date: "2023-12-01",
      order_index: 0,
    },
  ],
  others: [
    { id: 1, cv_id: 999, name: "React / Next.js", type: "hard_skills" },
    { id: 2, cv_id: 999, name: "Node.js / Express", type: "hard_skills" },
    { id: 3, cv_id: 999, name: "Go / Microservices", type: "hard_skills" },
    { id: 4, cv_id: 999, name: "PostgreSQL / Prisma", type: "hard_skills" },
    { id: 5, cv_id: 999, name: "Problem Solving", type: "soft_skills" },
    { id: 6, cv_id: 999, name: "English (Professional)", type: "soft_skills" },
  ],
};

const initialTemplateConfig: TemplateConfig = {
  id: "new-custom-template",
  name: "My Custom Template",
  layout: {
    type: "two-column",
    leftWidth: 60,
    rightWidth: 40,
    columnGap: 20,
  },
  sections: [
    { id: "header-name", variant: "bold-uppercase", position: "left", order: 1, visible: true, styles: { margin: [0, 0, 16, 0] } },
    { id: "summary", variant: "left-border", position: "left", order: 2, visible: true, styles: { borderColor: "#111827", borderWidth: [0, 0, 0, 4], margin: [0, 0, 24, 0] } },
    { id: "experience", variant: "bottom-border-title", position: "left", order: 3, visible: true, styles: { margin: [0, 0, 24, 0] } },
    { id: "organization", variant: "bottom-border-title", position: "left", order: 4, visible: true, styles: { margin: [0, 0, 24, 0] } },
    { id: "header-contact", variant: "icon-sidebar", position: "right", order: 1, visible: true, styles: { margin: [0, 0, 24, 0], textColor: "#4B5563" } },
    { id: "education", variant: "title-line-divider", position: "right", order: 2, visible: true, styles: { margin: [0, 0, 24, 0] } },
    { id: "skills", variant: "title-line-divider", position: "right", order: 3, visible: true, styles: { margin: [0, 0, 24, 0] } },
  ],
  globalStyles: {
    primaryColor: "#111827",
    secondaryColor: "#4B5563",
    backgroundColor: "#ffffff",
    fontFamily: "sans",
    fontSize: 10,
    lineHeight: 1.3,
  },
};

const sectionMeta = [
  { id: "header-name", name: "Header Name (Title)", variants: ["default", "bold-uppercase"] },
  { id: "header-contact", name: "Header Contact (Info)", variants: ["default", "icon-sidebar"] },
  { id: "summary", name: "Professional Summary", variants: ["default", "left-border"] },
  { id: "experience", name: "Work Experience", variants: ["default", "bottom-border-title"] },
  { id: "education", name: "Education History", variants: ["default", "title-line-divider"] },
  { id: "skills", name: "Skills List", variants: ["default", "title-line-divider"] },
  { id: "organization", name: "Organization involvement", variants: ["default", "bottom-border-title"] },
];

export default function CreateTemplatePage() {
  const [templateName, setTemplateName] = useState("New Custom Template");
  const [dbTemplates, setDbTemplates] = useState<any[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("new");
  
  // Ref for taking screenshot of the template
  const previewRef = useRef<HTMLDivElement>(null);

  // Template Config State
  const [config, setConfig] = useState<TemplateConfig>(initialTemplateConfig);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Fetch registered templates on mount
  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    try {
      const res = await getTemplates();
      if (res?.data?.templates) {
        setDbTemplates(res.data.templates);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleTemplateSelection = (id: string) => {
    setSelectedTemplateId(id);
    if (id === "new") {
      setConfig({
        ...initialTemplateConfig,
        id: "new-custom-template-" + Date.now(),
      });
      setTemplateName("New Custom Template");
    } else {
      const found = dbTemplates.find((t) => t.id === id);
      if (found) {
        setConfig(found.config);
        setTemplateName(found.name);
      }
    }
  };

  // State modification helpers
  const updateGlobalStyle = (key: keyof ElementStyles, value: any) => {
    setConfig((prev) => ({
      ...prev,
      globalStyles: {
        ...prev.globalStyles,
        [key]: value,
      },
    }));
  };

  const updateLayout = (key: string, value: any) => {
    setConfig((prev) => ({
      ...prev,
      layout: {
        ...prev.layout,
        [key]: value,
      },
    }));
  };

  const updateSection = (id: string, updates: Partial<SectionConfig>) => {
    setConfig((prev) => ({
      ...prev,
      sections: prev.sections.map((s) => (s.id === id ? { ...s, ...updates } : s)),
    }));
  };

  const updateSectionStyle = (id: string, styleKey: keyof ElementStyles, value: any) => {
    setConfig((prev) => ({
      ...prev,
      sections: prev.sections.map((s) => {
        if (s.id === id) {
          const oldStyles = s.styles || {};
          return {
            ...s,
            styles: {
              ...oldStyles,
              [styleKey]: value,
            },
          };
        }
        return s;
      }),
    }));
  };

  const moveSectionOrder = (id: string, direction: "up" | "down") => {
    const sections = [...config.sections];
    const index = sections.findIndex((s) => s.id === id);
    if (index === -1) return;

    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= sections.length) return;

    // Swap order values
    const temp = sections[index].order;
    sections[index].order = sections[targetIndex].order;
    sections[targetIndex].order = temp;

    // Sort to verify visually
    sections.sort((a, b) => a.order - b.order);

    setConfig((prev) => ({
      ...prev,
      sections,
    }));
  };

  // Save / Update logic
  const handleSave = async () => {
    if (!templateName.trim()) {
      setMessage({ type: "error", text: "Template Name is required" });
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      // 1. Capture template screenshot and upload to Cloudinary
      let thumbnailUrl = "";
      if (previewRef.current) {
        try {
          // Wait briefly to allow rendering to settle
          await new Promise((resolve) => setTimeout(resolve, 500));
          
          const canvas = await html2canvas(previewRef.current, {
            useCORS: true,
            scale: 0.8, // Slightly higher scale for better thumbnail quality
            logging: false,
            backgroundColor: "#ffffff",
          });
          
          const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
          if (blob) {
            const formData = new FormData();
            formData.append("file", blob, `template_${Date.now()}.png`);
            formData.append("folderName", "cv_templates");
            
            const uploadRes = await axios.post("/api/add/add-image", formData);
            if (uploadRes?.data?.statusCode === 200 && uploadRes?.data?.res?.secure_url) {
              thumbnailUrl = uploadRes.data.res.secure_url;
            }
          }
        } catch (screenshotErr) {
          console.error("Failed to capture template screenshot:", screenshotErr);
        }
      }

      // 2. Save or update template configuration with screenshot thumbnail
      if (selectedTemplateId === "new") {
        const payload = {
          name: templateName,
          config: {
            ...config,
            id: "custom-" + Math.random().toString(36).substring(2, 9),
            name: templateName,
          },
          ...(thumbnailUrl && { thumbnail: thumbnailUrl }),
        };
        const res = await createTemplate(payload);
        if (res?.data?.status) {
          setMessage({ type: "success", text: "Template created successfully!" });
          fetchTemplates();
          if (res.data.template?.id) {
            setSelectedTemplateId(res.data.template.id);
          }
        } else {
          setMessage({ type: "error", text: res?.data?.error || "Failed to create template" });
        }
      } else {
        const payload = {
          name: templateName,
          config: {
            ...config,
            name: templateName,
          },
          ...(thumbnailUrl && { thumbnail: thumbnailUrl }),
        };
        const res = await updateTemplate(selectedTemplateId, payload);
        if (res?.data?.status) {
          setMessage({ type: "success", text: "Template updated successfully!" });
          fetchTemplates();
        } else {
          setMessage({ type: "error", text: res?.data?.error || "Failed to update template" });
        }
      }
    } catch (e: any) {
      setMessage({ type: "error", text: e.message || "Failed to communicate with template API" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full flex flex-col min-h-screen bg-[#F9FAFB] text-black">
      {/* Top action header bar */}
      <header className="sticky top-0 z-40 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center space-x-4">
          <h1 className="text-xl font-bold text-gray-800">Dynamic CV Template Builder</h1>
          <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
            Admin Suite
          </span>
        </div>

        <div className="flex items-center space-x-3">
          {/* Load dropdown */}
          <div className="flex items-center space-x-2">
            <span className="text-xs text-gray-500 font-medium">Select Template:</span>
            <select
              value={selectedTemplateId}
              onChange={(e) => handleTemplateSelection(e.target.value)}
              className="bg-white border border-gray-300 rounded px-2 py-1.5 text-xs focus:ring-1 focus:ring-secondary focus:border-secondary"
            >
              <option value="new">🆕 Create New Template</option>
              {dbTemplates.map((t) => (
                <option key={t.id} value={t.id}>
                  ✏️ {t.name} (v{t.version})
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={handleSave}
            disabled={loading}
            className="bg-secondary text-black hover:opacity-90 active:scale-95 transition-all text-xs font-semibold px-4 py-2 rounded shadow-sm disabled:opacity-50"
          >
            {loading ? "Saving..." : selectedTemplateId === "new" ? "Save Template" : "Update Template"}
          </button>
        </div>
      </header>

      {/* Main body split view */}
      <main className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Left column: Controls Panel */}
        <section className="w-full lg:w-[42%] bg-white border-r border-gray-200 overflow-y-auto p-6 space-y-6">
          {message && (
            <div
              className={`p-3 rounded border text-xs font-medium ${
                message.type === "success"
                  ? "bg-green-50 border-green-200 text-green-700"
                  : "bg-red-50 border-red-200 text-red-700"
              }`}
            >
              {message.text}
            </div>
          )}

          {/* Form fields: Name */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-700 uppercase tracking-wider">Template Name</label>
            <input
              type="text"
              value={templateName}
              onChange={(e) => setTemplateName(e.target.value)}
              className="w-full bg-white border border-gray-300 rounded p-2 text-sm focus:ring-1 focus:ring-secondary focus:border-secondary"
              placeholder="e.g. Elegant Dual Column"
            />
          </div>

          <hr className="border-gray-150" />

          {/* Layout Controller */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider">Column & Layout</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[0.7rem] text-gray-500 font-medium">Layout Type</label>
                <select
                  value={config.layout.type}
                  onChange={(e) => updateLayout("type", e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded p-1.5 text-xs"
                >
                  <option value="single-column">Single Column</option>
                  <option value="two-column">Two Column Split</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[0.7rem] text-gray-500 font-medium">Column Gap (px)</label>
                <input
                  type="number"
                  min="0"
                  max="60"
                  value={config.layout.columnGap || 0}
                  onChange={(e) => updateLayout("columnGap", parseInt(e.target.value, 10))}
                  className="w-full bg-white border border-gray-300 rounded p-1 text-xs"
                />
              </div>
            </div>

            {config.layout.type === "two-column" && (
              <div className="space-y-2 bg-gray-50 p-3 rounded border border-gray-200">
                <div className="flex justify-between text-[0.7rem] font-semibold text-gray-600">
                  <span>Left Column Width: {config.layout.leftWidth || 60}%</span>
                  <span>Right Column Width: {config.layout.rightWidth || 40}%</span>
                </div>
                <input
                  type="range"
                  min="25"
                  max="75"
                  value={config.layout.leftWidth || 60}
                  onChange={(e) => {
                    const left = parseInt(e.target.value, 10);
                    const right = 100 - left;
                    setConfig((prev) => ({
                      ...prev,
                      layout: {
                        ...prev.layout,
                        leftWidth: left,
                        rightWidth: right,
                      },
                    }));
                  }}
                  className="w-full accent-secondary"
                />
              </div>
            )}
          </div>

          <hr className="border-gray-150" />

          {/* Global Styles Controller */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider">Global Styling</h3>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[0.7rem] text-gray-500 font-medium">Font Family</label>
                <select
                  value={config.globalStyles.fontFamily || "sans"}
                  onChange={(e) => updateGlobalStyle("fontFamily", e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded p-1.5 text-xs"
                >
                  <option value="sans">Modern Sans-Serif</option>
                  <option value="serif">Classic Serif</option>
                  <option value="mono">Clean Monospace</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[0.7rem] text-gray-500 font-medium">Base Font Size (px)</label>
                <input
                  type="number"
                  min="8"
                  max="16"
                  value={config.globalStyles.fontSize || 10}
                  onChange={(e) => updateGlobalStyle("fontSize", parseInt(e.target.value, 10))}
                  className="w-full bg-white border border-gray-300 rounded p-1 text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[0.7rem] text-gray-500 font-medium">Primary Accent Color</label>
                <div className="flex items-center space-x-2">
                  <input
                    type="color"
                    value={config.globalStyles.primaryColor || "#111827"}
                    onChange={(e) => updateGlobalStyle("primaryColor", e.target.value)}
                    className="w-8 h-8 rounded border border-gray-300 cursor-pointer p-0 bg-transparent"
                  />
                  <input
                    type="text"
                    value={config.globalStyles.primaryColor || "#111827"}
                    onChange={(e) => updateGlobalStyle("primaryColor", e.target.value)}
                    className="flex-1 bg-white border border-gray-300 rounded p-1 text-xs text-center"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[0.7rem] text-gray-500 font-medium">Secondary Text Color</label>
                <div className="flex items-center space-x-2">
                  <input
                    type="color"
                    value={config.globalStyles.secondaryColor || "#4B5563"}
                    onChange={(e) => updateGlobalStyle("secondaryColor", e.target.value)}
                    className="w-8 h-8 rounded border border-gray-300 cursor-pointer p-0 bg-transparent"
                  />
                  <input
                    type="text"
                    value={config.globalStyles.secondaryColor || "#4B5563"}
                    onChange={(e) => updateGlobalStyle("secondaryColor", e.target.value)}
                    className="flex-1 bg-white border border-gray-300 rounded p-1 text-xs text-center"
                  />
                </div>
              </div>
            </div>
          </div>

          <hr className="border-gray-150" />

          {/* Sections Arrangement & Variants */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider">Section Ordering & Variants</h3>
            
            <div className="space-y-3">
              {config.sections
                .sort((a, b) => a.order - b.order)
                .map((sec, idx) => {
                  const meta = sectionMeta.find((m) => m.id === sec.id);
                  if (!meta) return null;

                  return (
                    <div key={sec.id} className="border border-gray-200 rounded bg-white overflow-hidden shadow-sm">
                      <div className="bg-gray-50 px-3 py-2 flex items-center justify-between border-b border-gray-200">
                        <div className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={sec.visible}
                            onChange={(e) => updateSection(sec.id, { visible: e.target.checked })}
                            className="h-3.5 w-3.5 rounded text-secondary focus:ring-secondary border-gray-300"
                          />
                          <span className={`text-[0.75rem] font-bold ${sec.visible ? "text-gray-700" : "text-gray-400 line-through"}`}>
                            {meta.name}
                          </span>
                        </div>

                        {/* Order sorting buttons */}
                        <div className="flex items-center space-x-1">
                          <button
                            onClick={() => moveSectionOrder(sec.id, "up")}
                            disabled={idx === 0}
                            className="p-1 hover:bg-gray-200 disabled:opacity-30 rounded transition-colors"
                          >
                            ▲
                          </button>
                          <button
                            onClick={() => moveSectionOrder(sec.id, "down")}
                            disabled={idx === config.sections.length - 1}
                            className="p-1 hover:bg-gray-200 disabled:opacity-30 rounded transition-colors"
                          >
                            ▼
                          </button>
                        </div>
                      </div>

                      {sec.visible && (
                        <div className="p-3 grid grid-cols-2 gap-3 text-xs">
                          {/* Position dropdown */}
                          <div className="space-y-1">
                            <label className="text-[0.65rem] text-gray-400 font-semibold uppercase">Position</label>
                            <select
                              value={sec.position}
                              onChange={(e) => updateSection(sec.id, { position: e.target.value as any })}
                              className="w-full bg-white border border-gray-300 rounded p-1 text-[0.7rem]"
                            >
                              <option value="left">Left Column</option>
                              <option value="right">Right Column</option>
                              <option value="full">Full Width</option>
                            </select>
                          </div>

                          {/* Variant dropdown */}
                          <div className="space-y-1">
                            <label className="text-[0.65rem] text-gray-400 font-semibold uppercase">Style Variant</label>
                            <select
                              value={sec.variant}
                              onChange={(e) => updateSection(sec.id, { variant: e.target.value })}
                              className="w-full bg-white border border-gray-300 rounded p-1 text-[0.7rem]"
                            >
                              {meta.variants.map((v) => (
                                <option key={v} value={v}>
                                  {v}
                                </option>
                              ))}
                            </select>
                          </div>

                          {/* Top & Bottom Margins */}
                          <div className="col-span-2 space-y-1">
                            <label className="text-[0.65rem] text-gray-400 font-semibold uppercase">Margin Override (Top, Right, Bottom, Left)</label>
                            <div className="grid grid-cols-4 gap-2">
                              {[0, 1, 2, 3].map((posIdx) => {
                                const labels = ["Top", "Right", "Bottom", "Left"];
                                const currentMargins = sec.styles?.margin || [0, 0, 0, 0];
                                return (
                                  <div key={posIdx} className="space-y-0.5">
                                    <input
                                      type="number"
                                      value={currentMargins[posIdx]}
                                      onChange={(e) => {
                                        const val = parseInt(e.target.value, 10) || 0;
                                        const nextMargins = [...currentMargins] as [number, number, number, number];
                                        nextMargins[posIdx] = val;
                                        updateSectionStyle(sec.id, "margin", nextMargins);
                                      }}
                                      className="w-full bg-white border border-gray-300 rounded p-1 text-[0.7rem] text-center"
                                    />
                                    <span className="block text-[0.55rem] text-gray-400 text-center">{labels[posIdx]}</span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          </div>
        </section>

        {/* Right column: Interactive Preview Panel */}
        <section className="flex-1 bg-[#F3F4F6] p-8 flex justify-center items-start overflow-y-auto">
          <div 
            ref={previewRef}
            className="w-[210mm] min-h-[297mm] bg-white shadow-lg border border-gray-300 rounded p-10 relative outline-none"
            contentEditable={true}
            suppressContentEditableWarning={true}
          >
            {/* Page header tag */}
            <div 
              contentEditable={false} 
              data-html2canvas-ignore="true"
              className="absolute top-2 right-2 text-[0.6rem] bg-gray-100 text-gray-400 border border-gray-200 px-1.5 py-0.5 rounded font-mono select-none"
            >
              A4 PREVIEW SHEET (EDITABLE)
            </div>
            
            {/* Render the engine component */}
            <TemplateRenderer config={config} data={mockCVData} />
          </div>
        </section>
      </main>
    </div>
  );
}
