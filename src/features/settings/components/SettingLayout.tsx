import type { ReactNode } from "react";
import { Link } from "react-router-dom";

type BreadcrumbItem = {
  label: string;
  path?: string;
};

type SettingLayoutProps = {
  title: string;
  breadcrumb: BreadcrumbItem[];
  children: ReactNode;
};

export default function SettingLayout({
  title,
  breadcrumb,
  children,
}: SettingLayoutProps) {
  return (
    <div className="w-full px-6 py-8">
      {/* Breadcrumb */}
      <div className="mb-6 flex items-center gap-2 text-sm">
        {breadcrumb.map(
          (item, index) => (
            <div
              key={`${item.label}-${index}`}
              className="flex items-center gap-2"
            >
              {item.path ? (
                <Link
                  to={item.path}
                  className="text-slate-400 hover:text-slate-600"
                >
                  {item.label}
                </Link>
              ) : (
                <span className="font-medium text-slate-900">
                  {item.label}
                </span>
              )}

              {index <
                breadcrumb.length - 1 && (
                  <span className="text-slate-400">
                    /
                  </span>
                )}
            </div>
          )
        )}
      </div>

      {/* Card */}
      <div
        className="
          w-full
          bg-white
          rounded-xl
          overflow-visible
        "
      >
        {/* Header */}
        <div
          className="
            px-4
            py-5
            border-b
            border-slate-100
          "
        >
          <h1 className="text-lg font-semibold text-black">
            {title}
          </h1>
        </div>

        {/* Content */}
        <div className="p-4 overflow-visible">
          {children}
        </div>
      </div>
    </div>
  );
}