import React, { useState } from "react";
import { Link } from "react-router-dom";
import { BLOG_POSTS, BLOG_CATEGORIES } from "@/data/blog";
import { ArrowRight, Clock, CalendarBlank } from "@phosphor-icons/react";

export default function Blog() {
  const [cat, setCat] = useState("All");
  const posts = cat === "All" ? BLOG_POSTS : BLOG_POSTS.filter((p) => p.category === cat);
  return (
    <div data-testid="blog-page" className="container-x section">
      <div className="max-w-3xl">
        <span className="overline">Blog</span>
        <h1 className="mt-2 text-4xl sm:text-5xl font-extrabold tracking-tight text-navy-900">Guides & analysis</h1>
        <p className="mt-3 text-ash-700">Practical guides for real cybercrime scenarios in India.</p>
      </div>

      <div className="mt-8 flex flex-wrap gap-2">
        {["All", ...BLOG_CATEGORIES].map((c) => (
          <button key={c} data-testid={`blog-cat-${c}`} onClick={() => setCat(c)}
            className={`px-3 py-1.5 text-xs font-medium rounded-full border ${cat === c ? "bg-navy-800 text-white border-navy-800" : "bg-white text-navy-800 border-border hover:border-navy-500"}`}>
            {c}
          </button>
        ))}
      </div>

      <div className="mt-8 grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {posts.map((p) => (
          <Link key={p.slug} to={`/blog/${p.slug}`} data-testid={`blog-post-${p.slug}`} className="card-clean overflow-hidden card-hover group">
            <div className="aspect-[16/9] overflow-hidden bg-ash-100">
              <img src={p.cover} alt={p.title} className="h-full w-full object-cover" loading="lazy" />
            </div>
            <div className="p-5">
              <span className="badge-navy">{p.category}</span>
              <div className="mt-3 font-bold text-navy-900 group-hover:text-navy-700 line-clamp-2">{p.title}</div>
              <p className="mt-2 text-sm text-ash-700 leading-relaxed line-clamp-2">{p.excerpt}</p>
              <div className="mt-4 flex items-center gap-3 text-[11px] text-ash-500">
                <span className="flex items-center gap-1"><CalendarBlank size={12} /> {p.date}</span>
                <span className="flex items-center gap-1"><Clock size={12} /> {p.read_time}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {posts.length === 0 && (
        <div className="mt-8 card-clean p-10 text-center text-ash-500">No posts in this category yet.</div>
      )}
    </div>
  );
}
