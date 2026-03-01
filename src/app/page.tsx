"use client";

import { AnimatePresence, motion } from "framer-motion";
import { FormEvent, useEffect, useMemo, useState } from "react";

const TOTAL_QURAN_PAGES = 604;
const STORAGE_KEY = "khatam-planner-state-v1";

const JUZ_START_PAGES = [
  1, 22, 42, 62, 82, 102, 122, 142, 162, 182, 202, 222, 242, 262, 282, 302,
  322, 342, 362, 382, 402, 422, 442, 462, 482, 502, 522, 542, 562, 582,
];

type ScheduleDay = {
  day: number;
  startPage: number;
  endPage: number;
  pageCount: number;
};

type PlannerState = {
  startingJuz: number;
  targetDays: number;
  schedule: ScheduleDay[];
  completedDays: boolean[];
};

function createSchedule(startingJuz: number, targetDays: number): ScheduleDay[] {
  const startPage = JUZ_START_PAGES[startingJuz - 1] ?? 1;
  const totalPagesToRead = TOTAL_QURAN_PAGES - startPage + 1;
  const basePages = Math.floor(totalPagesToRead / targetDays);
  const extraPages = totalPagesToRead % targetDays;

  let cursor = startPage;

  return Array.from({ length: targetDays }, (_, index) => {
    const pageCount = basePages + (index < extraPages ? 1 : 0);

    if (pageCount === 0) {
      return {
        day: index + 1,
        startPage: cursor,
        endPage: cursor,
        pageCount: 0,
      };
    }

    const start = cursor;
    const end = Math.min(TOTAL_QURAN_PAGES, cursor + pageCount - 1);
    cursor = end + 1;

    return {
      day: index + 1,
      startPage: start,
      endPage: end,
      pageCount,
    };
  });
}

export default function Home() {
  const [startingJuzInput, setStartingJuzInput] = useState<number>(1);
  const [targetDaysInput, setTargetDaysInput] = useState<number>(30);
  const [planner, setPlanner] = useState<PlannerState | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      return;
    }

    try {
      const parsed = JSON.parse(saved) as PlannerState;
      if (
        parsed &&
        parsed.startingJuz >= 1 &&
        parsed.startingJuz <= 30 &&
        parsed.targetDays >= 1 &&
        parsed.schedule.length === parsed.targetDays
      ) {
        setStartingJuzInput(parsed.startingJuz);
        setTargetDaysInput(parsed.targetDays);
        setPlanner({
          ...parsed,
          completedDays: parsed.schedule.map((_, index) => Boolean(parsed.completedDays[index])),
        });
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  useEffect(() => {
    if (!planner) {
      return;
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(planner));
  }, [planner]);

  const stats = useMemo(() => {
    if (!planner) {
      return null;
    }

    const doneCount = planner.completedDays.filter(Boolean).length;
    const pagesTotal = planner.schedule.reduce((sum, day) => sum + day.pageCount, 0);
    const pagesPerDay = pagesTotal / planner.targetDays;

    return {
      doneCount,
      pagesTotal,
      pagesPerDay,
      progressPercent: Math.round((doneCount / planner.targetDays) * 100),
    };
  }, [planner]);

  const handleGeneratePlan = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const startingJuz = Math.min(30, Math.max(1, startingJuzInput));
    const targetDays = Math.min(365, Math.max(1, targetDaysInput));
    const schedule = createSchedule(startingJuz, targetDays);

    setStartingJuzInput(startingJuz);
    setTargetDaysInput(targetDays);
    setPlanner({
      startingJuz,
      targetDays,
      schedule,
      completedDays: new Array(targetDays).fill(false),
    });
  };

  const toggleDay = (index: number) => {
    setPlanner((prev) => {
      if (!prev) {
        return prev;
      }

      const completedDays = [...prev.completedDays];
      completedDays[index] = !completedDays[index];

      return {
        ...prev,
        completedDays,
      };
    });
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-cream text-teal-950">
      <div className="pattern-layer pointer-events-none absolute inset-0 opacity-70" />

      <main className="relative mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-8 sm:px-6 lg:py-10">
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="rounded-3xl border border-teal-800/20 bg-white/70 p-6 shadow-[0_10px_45px_rgba(0,128,128,0.15)] backdrop-blur"
        >
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-teal-700">
            Khatam Planner
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            Plan your Quran completion with calm, daily structure
          </h1>
          <p className="mt-3 max-w-2xl text-teal-900/85">
            Choose your starting Juz and target number of days. The planner will build a personalized day-by-day page schedule.
          </p>

          <form onSubmit={handleGeneratePlan} className="mt-6 grid gap-4 sm:grid-cols-3">
            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium text-teal-900">Starting Juz (1-30)</span>
              <input
                type="number"
                min={1}
                max={30}
                value={startingJuzInput}
                onChange={(event) => setStartingJuzInput(Number(event.target.value))}
                className="rounded-xl border border-teal-700/30 bg-cream px-3 py-2 text-lg outline-none transition focus:border-teal-700 focus:ring-2 focus:ring-teal-600/20"
              />
            </label>

            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium text-teal-900">Target Days</span>
              <input
                type="number"
                min={1}
                max={365}
                value={targetDaysInput}
                onChange={(event) => setTargetDaysInput(Number(event.target.value))}
                className="rounded-xl border border-teal-700/30 bg-cream px-3 py-2 text-lg outline-none transition focus:border-teal-700 focus:ring-2 focus:ring-teal-600/20"
              />
            </label>

            <button
              type="submit"
              className="mt-auto rounded-xl bg-teal-700 px-4 py-2.5 text-base font-semibold text-cream shadow-lg shadow-teal-900/20 transition hover:bg-teal-800"
            >
              Generate Schedule
            </button>
          </form>
        </motion.section>

        <AnimatePresence mode="wait">
          {planner && stats ? (
            <motion.section
              key="schedule"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35 }}
              className="rounded-3xl border border-teal-800/20 bg-white/75 p-6 shadow-[0_10px_45px_rgba(0,128,128,0.12)] backdrop-blur"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2 className="text-2xl font-semibold">Your Personalized Schedule</h2>
                  <p className="text-teal-900/85">
                    Start from Juz {planner.startingJuz} (Page {planner.schedule[0]?.startPage}) for {planner.targetDays} days.
                  </p>
                </div>
                <div className="rounded-xl bg-teal-700/10 px-4 py-3 text-sm text-teal-900">
                  <p>Pages/day required: {stats.pagesPerDay.toFixed(2)}</p>
                  <p>Progress: {stats.doneCount}/{planner.targetDays} days ({stats.progressPercent}%)</p>
                </div>
              </div>

              <div className="mt-4 h-2 overflow-hidden rounded-full bg-teal-900/10">
                <motion.div
                  className="h-full rounded-full bg-teal-700"
                  initial={{ width: 0 }}
                  animate={{ width: `${stats.progressPercent}%` }}
                  transition={{ duration: 0.4 }}
                />
              </div>

              <ul className="mt-6 grid gap-3 md:grid-cols-2">
                {planner.schedule.map((item, index) => {
                  const isDone = planner.completedDays[index];
                  const dayLine = item.pageCount
                    ? `Day ${item.day}: Page ${item.startPage}-${item.endPage}`
                    : `Day ${item.day}: Revision / Catch-up`;

                  return (
                    <motion.li
                      key={item.day}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: Math.min(index * 0.03, 0.45), duration: 0.25 }}
                      className={`rounded-2xl border p-4 transition ${
                        isDone
                          ? "border-teal-700/30 bg-teal-700/10"
                          : "border-teal-700/20 bg-cream/70"
                      }`}
                    >
                      <label className="flex cursor-pointer items-start gap-3">
                        <input
                          type="checkbox"
                          checked={isDone}
                          onChange={() => toggleDay(index)}
                          className="mt-1 h-5 w-5 rounded border-teal-700 text-teal-700 focus:ring-teal-600"
                        />
                        <div>
                          <p className="font-semibold text-teal-950">{dayLine}</p>
                          <p className="text-sm text-teal-800/80">
                            {isDone ? `Day ${item.day} Done ✅` : `${item.pageCount} page(s) planned`}
                          </p>
                        </div>
                      </label>
                    </motion.li>
                  );
                })}
              </ul>
            </motion.section>
          ) : null}
        </AnimatePresence>
      </main>
    </div>
  );
}
