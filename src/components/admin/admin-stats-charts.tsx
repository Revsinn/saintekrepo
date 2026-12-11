"use client";

import React from "react";
import Link from "next/link";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Download, Eye } from "lucide-react";
import { useLanguage } from "@/contexts/language-context";
import { CATEGORY_BADGE_STYLES, type StudyProgramDTO } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export interface StatsResponse {
  summary: {
    totalDocuments: number;
    totalViews: number;
    totalDownloads: number;
    totalUsers: number;
    totalReviews: number;
    totalBookmarks: number;
    totalStudyPrograms: number;
  };
  byCategory: {
    category: string;
    count: number;
    views: number;
    downloads: number;
  }[];
  byStudyProgram: {
    id: string;
    code: string;
    nameId: string;
    nameEn: string;
    count: number;
  }[];
  byYear: {
    year: number;
    count: number;
  }[];
  topDocuments: {
    id: string;
    title: string;
    authors: string;
    year: number;
    category: string;
    viewCount: number;
    downloadCount: number;
    studyProgram: StudyProgramDTO;
  }[];
}

const CHART_COLORS = [
  "#1e3a8a", // Oxford Navy
  "#0f766e", // Deep Teal
  "#4338ca", // Scholarly Indigo
  "#b45309", // Academic Amber
  "#9f1239", // Muted Crimson
  "#334155", // Slate Ink
  "#0369a1", // Cobalt
  "#3f6212", // Olive
];

export function AdminStatsCharts({ stats }: { stats: StatsResponse }) {
  const { t, getStudyProgramName } = useLanguage();

  const categoryData = stats.byCategory.map((item) => ({
    name: t(`categories.${item.category}`),
    category: item.category,
    count: item.count,
    views: item.views,
    downloads: item.downloads,
  }));

  const prodiData = stats.byStudyProgram.map((sp) => ({
    code: sp.code,
    name: getStudyProgramName(sp),
    count: sp.count,
  }));

  const nonZeroPieData = categoryData.filter((item) => item.count > 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* BarChart: Dokumen per Kategori */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("admin.chartByCategory")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[250px] w-full sm:h-[300px]">
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <BarChart
                  data={categoryData}
                  margin={{ top: 10, right: 12, left: -16, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                  <XAxis dataKey="name" interval={0} tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" name={t("admin.kpiDocuments")} radius={[6, 6, 0, 0]}>
                    {categoryData.map((entry, idx) => (
                      <Cell
                        key={entry.category}
                        fill={CHART_COLORS[idx % CHART_COLORS.length]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* BarChart: Dokumen per Program Studi */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("admin.chartByProdi")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[250px] w-full sm:h-[300px]">
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <BarChart
                  data={prodiData}
                  margin={{ top: 10, right: 12, left: -16, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                  <XAxis dataKey="code" interval={0} tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip
                    formatter={(value) => [value, t("admin.kpiDocuments")]}
                    labelFormatter={(_label, payload) =>
                      payload?.[0]?.payload?.name ?? ""
                    }
                  />
                  <Bar
                    dataKey="count"
                    name={t("admin.kpiDocuments")}
                    fill="#1e3a8a"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* PieChart: Proporsi Kategori */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">{t("admin.chartProportion")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[260px] w-full sm:h-[280px]">
              {nonZeroPieData.length === 0 ? (
                <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                  {t("common.noData")}
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                  <PieChart>
                    <Pie
                      data={nonZeroPieData}
                      dataKey="count"
                      nameKey="name"
                      cx="50%"
                      cy="45%"
                      outerRadius={82}
                      label
                    >
                      {nonZeroPieData.map((entry, idx) => (
                        <Cell
                          key={entry.category}
                          fill={CHART_COLORS[idx % CHART_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend verticalAlign="bottom" height={36} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Top 5 Popular Documents */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-base">{t("admin.topDocuments")}</CardTitle>
          </CardHeader>
          <CardContent>
            {stats.topDocuments.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                {t("common.noData")}
              </p>
            ) : (
              <div className="divide-y divide-border">
                {stats.topDocuments.map((doc, index) => (
                  <div
                    key={doc.id}
                    className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-bold text-primary">
                          {index + 1}
                        </span>
                        <Link
                          href={`/documents/${doc.id}`}
                          className="truncate text-sm font-semibold hover:text-primary hover:underline"
                        >
                          {doc.title}
                        </Link>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 pl-7 text-xs text-muted-foreground">
                        <Badge
                          variant="outline"
                          className={CATEGORY_BADGE_STYLES[doc.category]}
                        >
                          {t(`categories.${doc.category}`)}
                        </Badge>
                        <span>{getStudyProgramName(doc.studyProgram)}</span>
                        <span>({doc.year})</span>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-3 text-xs font-medium tabular-nums text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <Eye className="h-3.5 w-3.5 text-primary" />
                        {doc.viewCount}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Download className="h-3.5 w-3.5 text-primary" />
                        {doc.downloadCount}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
