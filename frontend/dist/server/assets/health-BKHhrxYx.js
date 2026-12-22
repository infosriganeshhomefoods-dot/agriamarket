import { l as crops, t as CropPicker } from "./controls-DuQPB7Ly.js";
import { i as SampleNotice } from "./router-C1PL2f7s.js";
import { i as Button, r as useLang } from "./i18n-DYHw9Oqc.js";
import { useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { AlertTriangle, Cpu, Leaf, TestTube } from "lucide-react";
// src/routes/health.tsx?tsr-split=component
var DEMO_SENSOR = {
	moisture: 22,
	temp: 31.4,
	humidity: 64,
	ph: 5.4,
	source: "DEMO ESP32 Node"
};
function HealthPage() {
	const { t, lang } = useLang();
	const [crop, setCrop] = useState("tomato");
	const [leafFile, setLeafFile] = useState("");
	const [leafError, setLeafError] = useState("");
	const [confidence, setConfidence] = useState(.84);
	const [leafLabel, setLeafLabel] = useState("Early Blight / Nutrient Stress");
	const [testDate, setTestDate] = useState("2023-06-15");
	const [nVal, setNVal] = useState(175);
	const [pVal, setPVal] = useState(24);
	const [kVal, setKVal] = useState(190);
	const [phVal, setPhVal] = useState(5.4);
	const [soilConfirmed, setSoilConfirmed] = useState(false);
	const [useIoT, setUseIoT] = useState(true);
	const [nowMs] = useState(() => Date.now());
	const handleLeafFile = (e) => {
		const file = e.target.files?.[0];
		setLeafError("");
		if (!file) return;
		if (!["image/jpeg", "image/png"].includes(file.type)) {
			setLeafError(lang === "te" ? "JPG లేదా PNG ఫోటో మాత్రమే అప్‌లోడ్ చేయండి (PDF అనుమతించబడదు)." : "Upload JPG or PNG image only (PDFs are rejected).");
			setLeafFile("");
			return;
		}
		if (file.size > 5242880) {
			setLeafError(lang === "te" ? "ఫైల్ 5 MB కంటే తక్కువగా ఉండాలి." : "File must be under 5 MB.");
			setLeafFile("");
			return;
		}
		setLeafFile(file.name);
	};
	const uncertain = confidence < .7;
	const parsedDate = testDate ? new Date(testDate) : null;
	const isOldReport = parsedDate && !Number.isNaN(parsedDate.getTime()) && nowMs - parsedDate.getTime() > 63072e6;
	const causes = [];
	const missing = [];
	if (!uncertain && leafFile) causes.push({
		cause: lang === "te" ? `ఆకు స్క్రీనింగ్ సూచన: ${leafLabel}` : `Leaf screening indication: ${leafLabel}`,
		evidence: lang === "te" ? `నమూనా మోడల్ విశ్వాసం ${Math.round(confidence * 100)}%` : `Model confidence ${Math.round(confidence * 100)}%`
	});
	else if (uncertain) missing.push(lang === "te" ? "ఆకు ఫోటో స్పష్టంగా లేదు (< 70%); మళ్లీ తీయండి లేదా వ్యవసాయ అధికారిని సంప్రదించండి." : "Leaf photo confidence is below 70%; retake photo or contact an agriculture officer.");
	else missing.push(lang === "te" ? "ఆకు ఫోటో ఇంకా అప్‌లోడ్ చేయలేదు." : "No leaf photo uploaded yet.");
	if (soilConfirmed) {
		if (nVal < 240) causes.push({
			cause: lang === "te" ? "నత్రజని (Nitrogen) లోపం ఉండవచ్చు" : "Possible Nitrogen (N) deficiency",
			evidence: `N = ${nVal} kg/ha (< 240 kg/ha reference)`
		});
		if (phVal < 5.5 || phVal > 7.5) causes.push({
			cause: lang === "te" ? "నేల pH సమతుల్యంగా లేదు" : "Unsuitable soil pH for nutrient uptake",
			evidence: `pH = ${phVal} (outside 5.5–7.5 reference)`
		});
	} else missing.push(lang === "te" ? "మట్టి పరీక్ష విలువలు ఇంకా నిర్ధారించబడలేదు (నిర్ధారించే వరకు విశ్లేషణలో వాడబడవు)." : "Soil values are not yet confirmed (ignored until confirmed).");
	if (useIoT) {
		if (DEMO_SENSOR.moisture < 25) causes.push({
			cause: lang === "te" ? "నీటి ఒత్తిడి (తక్కువ తేమ) ఉండవచ్చు" : "Possible water stress",
			evidence: `${DEMO_SENSOR.source}: moisture ${DEMO_SENSOR.moisture}% (< 25%)`
		});
	} else missing.push(lang === "te" ? "లైవ్ IoT సెన్సార్ రీడింగ్‌లు కనెక్ట్ కాలేదు." : "Live IoT sensor readings not connected.");
	return /* @__PURE__ */ jsxs("main", { children: [/* @__PURE__ */ jsx(SampleNotice, {}), /* @__PURE__ */ jsxs("div", {
		className: "mx-auto max-w-content px-4 py-10 sm:px-6",
		children: [
			/* @__PURE__ */ jsx("h1", {
				className: "title-lg",
				children: t({
					en: "Leaf, Soil & IoT Health Check",
					te: "ఆకు, నేల మరియు IoT ఆరోగ్య పరీక్ష"
				})
			}),
			/* @__PURE__ */ jsx("p", {
				className: "mt-2 max-w-reading text-muted-foreground",
				children: t({
					en: "Preliminary screening only — never a confirmed laboratory diagnosis.",
					te: "ఇది ప్రాథమిక స్క్రీనింగ్ మాత్రమే — ఖచ్చితమైన ల్యాబ్ నిర్ధారణ కాదు."
				})
			}),
			/* @__PURE__ */ jsx("div", {
				className: "mt-6",
				children: /* @__PURE__ */ jsx(CropPicker, {
					value: crop,
					onChange: setCrop
				})
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-8 grid gap-6 lg:grid-cols-2",
				children: [/* @__PURE__ */ jsxs("section", {
					className: "rounded-md border bg-card p-6",
					children: [
						/* @__PURE__ */ jsxs("h2", {
							className: "flex items-center gap-2 text-xl font-bold",
							children: [/* @__PURE__ */ jsx(Leaf, { className: "size-5 text-primary" }), t({
								en: "1. Leaf Photo Screening",
								te: "1. ఆకు ఫోటో స్క్రీనింగ్"
							})]
						}),
						/* @__PURE__ */ jsx("p", {
							className: "mt-2 text-sm text-muted-foreground",
							children: t({
								en: "Take photo in clear daylight, sharp focus, single leaf centered (JPG/PNG, max 5 MB).",
								te: "పగటి వెలుతురులో స్పష్టంగా ఒక్క ఆకు ఫోటో తీయండి (JPG/PNG, గరిష్టంగా 5 MB)."
							})
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "mt-4 space-y-3",
							children: [
								/* @__PURE__ */ jsx("input", {
									type: "file",
									accept: "image/jpeg,image/png",
									onChange: handleLeafFile,
									className: "block w-full rounded-md border p-2 text-sm"
								}),
								leafFile && /* @__PURE__ */ jsxs("p", {
									className: "text-sm font-medium text-primary",
									children: [
										t({
											en: "Selected:",
											te: "ఎంచుకున్నది:"
										}),
										" ",
										leafFile,
										" (",
										t(crops[crop].name),
										")"
									]
								}),
								leafError && /* @__PURE__ */ jsx("p", {
									role: "alert",
									className: "text-sm font-medium text-destructive",
									children: leafError
								}),
								/* @__PURE__ */ jsxs("label", {
									className: "block text-sm",
									children: [/* @__PURE__ */ jsxs("span", {
										className: "font-medium",
										children: [
											t({
												en: "Demo confidence threshold test:",
												te: "డెమో నమ్మకం స్థాయి పరీక్ష:"
											}),
											" ",
											Math.round(confidence * 100),
											"%"
										]
									}), /* @__PURE__ */ jsx("input", {
										type: "range",
										min: .4,
										max: .95,
										step: .05,
										value: confidence,
										onChange: (e) => setConfidence(Number(e.target.value)),
										className: "mt-1 w-full"
									})]
								}),
								/* @__PURE__ */ jsxs("label", {
									className: "block text-sm",
									children: [/* @__PURE__ */ jsx("span", {
										className: "font-medium",
										children: t({
											en: "Demo leaf class:",
											te: "డెమో ఆకు తరగతి:"
										})
									}), /* @__PURE__ */ jsxs("select", {
										value: leafLabel,
										onChange: (e) => setLeafLabel(e.target.value),
										className: "mt-1 block w-full rounded-md border bg-background p-2",
										children: [
											/* @__PURE__ */ jsx("option", {
												value: "Early Blight / Nutrient Stress",
												children: "Early Blight / Nutrient Stress"
											}),
											/* @__PURE__ */ jsx("option", {
												value: "Leaf Spot",
												children: "Leaf Spot"
											}),
											/* @__PURE__ */ jsx("option", {
												value: "Healthy",
												children: "Healthy"
											})
										]
									})]
								})
							]
						})
					]
				}), /* @__PURE__ */ jsxs("section", {
					className: "rounded-md border bg-card p-6",
					children: [
						/* @__PURE__ */ jsxs("h2", {
							className: "flex items-center gap-2 text-xl font-bold",
							children: [/* @__PURE__ */ jsx(TestTube, { className: "size-5 text-primary" }), t({
								en: "2. Soil Health Card Values",
								te: "2. సాయిల్ హెల్త్ కార్డ్ విలువలు"
							})]
						}),
						/* @__PURE__ */ jsx("p", {
							className: "mt-2 text-sm text-muted-foreground",
							children: t({
								en: "OCR values are never used until you review and confirm them.",
								te: "మీరు తనిఖీ చేసి నిర్ధారించే వరకు OCR విలువలు వాడబడవు."
							})
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "mt-4 grid grid-cols-2 gap-3 text-sm",
							children: [
								/* @__PURE__ */ jsxs("label", {
									className: "col-span-2",
									children: [/* @__PURE__ */ jsx("span", {
										className: "font-medium",
										children: t({
											en: "Test date",
											te: "పరీక్ష తేదీ"
										})
									}), /* @__PURE__ */ jsx("input", {
										type: "date",
										value: testDate,
										onChange: (e) => setTestDate(e.target.value),
										className: "mt-1 block w-full rounded-md border bg-background p-2"
									})]
								}),
								isOldReport && /* @__PURE__ */ jsxs("p", {
									role: "alert",
									className: "col-span-2 flex items-center gap-2 rounded-md bg-marigold/20 p-2 text-sm font-semibold text-brinjal",
									children: [/* @__PURE__ */ jsx(AlertTriangle, { className: "size-4 shrink-0" }), t({
										en: "Report is older than 2 years — re-test recommended.",
										te: "నివేదిక 2 సంవత్సరాల కంటే పాతది — మళ్లీ పరీక్ష చేయించండి."
									})]
								}),
								/* @__PURE__ */ jsxs("label", { children: [/* @__PURE__ */ jsx("span", { children: "N (kg/ha)" }), /* @__PURE__ */ jsx("input", {
									type: "number",
									value: nVal,
									onChange: (e) => setNVal(Number(e.target.value)),
									className: "mt-1 block w-full rounded-md border p-2"
								})] }),
								/* @__PURE__ */ jsxs("label", { children: [/* @__PURE__ */ jsx("span", { children: "P (kg/ha)" }), /* @__PURE__ */ jsx("input", {
									type: "number",
									value: pVal,
									onChange: (e) => setPVal(Number(e.target.value)),
									className: "mt-1 block w-full rounded-md border p-2"
								})] }),
								/* @__PURE__ */ jsxs("label", { children: [/* @__PURE__ */ jsx("span", { children: "K (kg/ha)" }), /* @__PURE__ */ jsx("input", {
									type: "number",
									value: kVal,
									onChange: (e) => setKVal(Number(e.target.value)),
									className: "mt-1 block w-full rounded-md border p-2"
								})] }),
								/* @__PURE__ */ jsxs("label", { children: [/* @__PURE__ */ jsx("span", { children: "pH" }), /* @__PURE__ */ jsx("input", {
									type: "number",
									step: "0.1",
									value: phVal,
									onChange: (e) => setPhVal(Number(e.target.value)),
									className: "mt-1 block w-full rounded-md border p-2"
								})] }),
								/* @__PURE__ */ jsxs("label", {
									className: "col-span-2 flex items-center gap-2 pt-2 font-medium",
									children: [/* @__PURE__ */ jsx("input", {
										type: "checkbox",
										checked: soilConfirmed,
										onChange: (e) => setSoilConfirmed(e.target.checked)
									}), t({
										en: "I confirm these soil values are accurate",
										te: "ఈ మట్టి విలువలు సరైనవని నేను నిర్ధారిస్తున్నాను"
									})]
								})
							]
						})
					]
				})]
			}),
			/* @__PURE__ */ jsxs("section", {
				className: "mt-6 rounded-md border bg-card p-6",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "flex flex-wrap items-center justify-between gap-3",
						children: [/* @__PURE__ */ jsxs("h2", {
							className: "flex items-center gap-2 text-xl font-bold",
							children: [/* @__PURE__ */ jsx(Cpu, { className: "size-5 text-primary" }), t({
								en: "3. Combined Analysis & Optional ESP32 IoT",
								te: "3. సంయుక్త విశ్లేషణ & ఐచ్ఛిక IoT"
							})]
						}), /* @__PURE__ */ jsx(Button, {
							type: "button",
							variant: "outline",
							onClick: () => setUseIoT((v) => !v),
							children: useIoT ? t({
								en: "Disable DEMO IoT",
								te: "DEMO IoT ఆపండి"
							}) : t({
								en: "Connect DEMO IoT",
								te: "DEMO IoT కలపండి"
							})
						})]
					}),
					useIoT && /* @__PURE__ */ jsxs("p", {
						className: "mt-2 text-sm text-muted-foreground",
						children: [
							/* @__PURE__ */ jsx("span", {
								className: "mr-2 inline-block rounded bg-marigold px-1.5 py-0.5 text-xs font-semibold text-brinjal",
								children: "DEMO"
							}),
							"Moisture: ",
							DEMO_SENSOR.moisture,
							"% · Air Temp: ",
							DEMO_SENSOR.temp,
							"°C · Humidity: ",
							DEMO_SENSOR.humidity,
							"% · pH: ",
							DEMO_SENSOR.ph
						]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "mt-5 grid gap-6 md:grid-cols-2",
						children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h3", {
							className: "font-semibold",
							children: t({
								en: "Possible Causes & Evidence",
								te: "సాధ్యమైన కారణాలు & ఆధారాలు"
							})
						}), causes.length === 0 ? /* @__PURE__ */ jsx("p", {
							className: "mt-2 text-sm text-muted-foreground",
							children: t({
								en: "No confirmed causes flagged yet.",
								te: "ఇంకా కారణాలు గుర్తించబడలేదు."
							})
						}) : /* @__PURE__ */ jsx("ul", {
							className: "mt-2 space-y-2 text-sm",
							children: causes.map((c, idx) => /* @__PURE__ */ jsxs("li", {
								className: "rounded-md border p-3",
								children: [/* @__PURE__ */ jsx("strong", {
									className: "block",
									children: c.cause
								}), /* @__PURE__ */ jsx("span", {
									className: "text-muted-foreground",
									children: c.evidence
								})]
							}, idx))
						})] }), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h3", {
							className: "font-semibold",
							children: t({
								en: "Missing Data / Notices",
								te: "తక్కువగా ఉన్న సమాచారం"
							})
						}), /* @__PURE__ */ jsx("ul", {
							className: "mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground",
							children: missing.map((m, idx) => /* @__PURE__ */ jsx("li", { children: m }, idx))
						})] })]
					})
				]
			})
		]
	})] });
}
export { HealthPage as component };
