/**
 * Fetch and clean verified historical daily precipitation data for Jammu
 * Source: Open-Meteo Historical Weather API (ERA5 Reanalysis)
 * Coordinates: 32.7266 N, 74.8570 E | Period: 1981-01-01 to 2025-12-31
 */

import fs from "node:fs";
import path from "node:path";

const LAT = 32.7266;
const LON = 74.8570;
const START_DATE = "1981-01-01";
const END_DATE = "2025-12-31";
const API_URL =
  `https://archive-api.open-meteo.com/v1/archive` +
  `?latitude=${LAT}&longitude=${LON}` +
  `&start_date=${START_DATE}&end_date=${END_DATE}` +
  `&daily=precipitation_sum&timezone=Asia%2FKolkata`;

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

function getSeason(month) {
  // Non-overlapping IMD calendar-year season grouping so 4 seasons sum to 100% of annual rainfall
  if (month === 1 || month === 2) return "Winter (JF)";
  if (month >= 3 && month <= 5) return "Pre-Monsoon (MAM)";
  if (month >= 6 && month <= 9) return "Monsoon (JJAS)";
  return "Post-Monsoon (OND)";
}

function round1(val) {
  return Math.round(val * 10) / 10;
}

function round2(val) {
  return Math.round(val * 100) / 100;
}

async function main() {
  console.log("Fetching Jammu historical precipitation from Open-Meteo...");
  const response = await fetch(API_URL);
  if (!response.ok) {
    throw new Error(`HTTP error ${response.status}: ${response.statusText}`);
  }
  const json = await response.json();

  const dates = json?.daily?.time;
  const precip = json?.daily?.precipitation_sum;
  if (!Array.isArray(dates) || !Array.isArray(precip) || dates.length !== precip.length) {
    throw new Error("Invalid daily data format received from Open-Meteo.");
  }

  const outDir = path.resolve("data");
  fs.mkdirSync(outDir, { recursive: true });

  // Validate & aggregate daily records
  let missingCount = 0;
  let negativeCount = 0;
  const dailyRows = ["date,year,month,day,season,precipitation_mm,is_rainy_day"];
  const monthlyMap = new Map();

  for (let i = 0; i < dates.length; i++) {
    const dateStr = dates[i];
    let val = precip[i];
    if (val === null || val === undefined || Number.isNaN(Number(val))) {
      missingCount++;
      val = 0;
    } else {
      val = Number(val);
      if (val < 0) {
        negativeCount++;
        val = 0;
      }
    }

    const [yStr, mStr, dStr] = dateStr.split("-");
    const year = Number(yStr);
    const month = Number(mStr);
    const day = Number(dStr);
    const season = getSeason(month);
    const isRainyDay = val >= 2.5 ? 1 : 0; // IMD standard >= 2.5 mm

    dailyRows.push(`${dateStr},${year},${month},${day},"${season}",${round1(val)},${isRainyDay}`);

    const mKey = `${year}-${String(month).padStart(2, "0")}`;
    if (!monthlyMap.has(mKey)) {
      monthlyMap.set(mKey, {
        year,
        month,
        monthName: MONTH_NAMES[month - 1],
        season,
        rainfallMm: 0,
        rainyDays: 0,
        maxDailyMm: 0,
        daysCount: 0
      });
    }
    const mEntry = monthlyMap.get(mKey);
    mEntry.rainfallMm += val;
    mEntry.rainyDays += isRainyDay;
    if (val > mEntry.maxDailyMm) mEntry.maxDailyMm = val;
    mEntry.daysCount += 1;
  }

  // Build monthly CSV & annual aggregation
  const monthlyRecords = [];
  const monthlyCsv = ["year,month,month_name,season,rainfall_mm,rainy_days,max_daily_mm,days_in_month"];
  const annualMap = new Map();

  for (const entry of monthlyMap.values()) {
    const cleanRain = round2(entry.rainfallMm);
    const cleanMax = round1(entry.maxDailyMm);
    monthlyRecords.push({
      year: entry.year,
      month: entry.month,
      monthName: entry.monthName,
      season: entry.season,
      rainfallMm: cleanRain,
      rainyDays: entry.rainyDays,
      maxDailyMm: cleanMax
    });
    monthlyCsv.push(
      `${entry.year},${entry.month},${entry.monthName},"${entry.season}",${cleanRain},${entry.rainyDays},${cleanMax},${entry.daysCount}`
    );

    if (!annualMap.has(entry.year)) {
      annualMap.set(entry.year, {
        year: entry.year,
        months: new Array(12).fill(0),
        winterJF: 0,
        preMonsoonMAM: 0,
        monsoonJJAS: 0,
        postMonsoonOND: 0,
        annualMm: 0,
        rainyDays: 0,
        maxDailyMm: 0
      });
    }
    const aEntry = annualMap.get(entry.year);
    aEntry.months[entry.month - 1] = cleanRain;
    aEntry.annualMm += cleanRain;
    aEntry.rainyDays += entry.rainyDays;
    if (cleanMax > aEntry.maxDailyMm) aEntry.maxDailyMm = cleanMax;

    if (entry.month <= 2) aEntry.winterJF += cleanRain;
    else if (entry.month <= 5) aEntry.preMonsoonMAM += cleanRain;
    else if (entry.month <= 9) aEntry.monsoonJJAS += cleanRain;
    else aEntry.postMonsoonOND += cleanRain;
  }

  const annualRecords = [];
  const annualCsv = [
    "year,annual_mm,winter_jf_mm,pre_monsoon_mam_mm,monsoon_jjas_mm,post_monsoon_ond_mm,monsoon_share_pct,pci,rainy_days,max_daily_mm"
  ];

  for (const a of annualMap.values()) {
    const total = round2(a.annualMm);
    const sumSq = a.months.reduce((acc, p) => acc + p * p, 0);
    const pci = total > 0 ? round2((100 * sumSq) / (total * total)) : 0;
    const monsoonSharePct = total > 0 ? round2((a.monsoonJJAS / total) * 100) : 0;

    const rec = {
      year: a.year,
      annualMm: total,
      winterJF: round2(a.winterJF),
      preMonsoonMAM: round2(a.preMonsoonMAM),
      monsoonJJAS: round2(a.monsoonJJAS),
      postMonsoonOND: round2(a.postMonsoonOND),
      monsoonSharePct,
      pci,
      rainyDays: a.rainyDays,
      maxDailyMm: round1(a.maxDailyMm),
      months: a.months
    };
    annualRecords.push(rec);

    annualCsv.push(
      `${rec.year},${rec.annualMm},${rec.winterJF},${rec.preMonsoonMAM},${rec.monsoonJJAS},${rec.postMonsoonOND},${rec.monsoonSharePct},${rec.pci},${rec.rainyDays},${rec.maxDailyMm}`
    );
  }

  const metadata = {
    location: "Jammu, Jammu & Kashmir, India",
    latitude: json.latitude,
    longitude: json.longitude,
    elevationM: json.elevation,
    timezone: json.timezone,
    source: "Open-Meteo Historical Weather API (ERA5 Reanalysis)",
    sourceUrl: "https://open-meteo.com/en/docs/historical-weather-api",
    period: `${START_DATE} to ${END_DATE}`,
    yearsCount: annualRecords.length,
    totalDays: dates.length,
    missingDaysReplacedWithZero: missingCount,
    negativeDaysReplacedWithZero: negativeCount,
    rainyDayThresholdMm: 2.5,
    generatedAt: new Date().toISOString()
  };

  fs.writeFileSync(path.join(outDir, "jammu_daily_1981_2025.csv"), dailyRows.join("\n"), "utf8");
  fs.writeFileSync(path.join(outDir, "jammu_monthly_1981_2025.csv"), monthlyCsv.join("\n"), "utf8");
  fs.writeFileSync(path.join(outDir, "jammu_annual_1981_2025.csv"), annualCsv.join("\n"), "utf8");

  const bundlePayload = {
    metadata,
    annual: annualRecords,
    monthly: monthlyRecords
  };

  fs.writeFileSync(
    path.join(outDir, "jammu_rainfall_summary.json"),
    JSON.stringify(bundlePayload, null, 2),
    "utf8"
  );

  // Browser-friendly script (works both via file:// and http://)
  const jsBundle = `// Auto-generated verified dataset for Jammu (1981-2025)\nwindow.JAMMU_RAINFALL_DATASET = ${JSON.stringify(bundlePayload)};\n`;
  fs.writeFileSync(path.join(outDir, "jammu_rainfall_data.js"), jsBundle, "utf8");

  console.log("Dataset generated successfully:");
  console.log(`- Years: ${annualRecords[0].year} to ${annualRecords[annualRecords.length - 1].year} (${annualRecords.length} years)`);
  console.log(`- Total days: ${dates.length} | Missing: ${missingCount} | Negative: ${negativeCount}`);
  const meanAnnual = annualRecords.reduce((s, r) => s + r.annualMm, 0) / annualRecords.length;
  console.log(`- Mean Annual Rainfall: ${round2(meanAnnual)} mm`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
