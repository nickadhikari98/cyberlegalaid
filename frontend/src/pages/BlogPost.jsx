import React from "react";
import { Link, useParams } from "react-router-dom";
import { BLOG_POSTS } from "@/data/blog";
import Seo from "@/components/Seo";
import { ArrowLeft, ArrowRight, WhatsappLogo } from "@phosphor-icons/react";

export default function BlogPost() {
  const { slug } = useParams();
  const post = BLOG_POSTS.find((p) => p.slug === slug);
  if (!post) return <div className="container-x section text-ash-500">Post not found.</div>;

  const related = BLOG_POSTS.filter((p) => p.slug !== slug).slice(0, 3);

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    image: post.cover,
    datePublished: post.date,
    author: { "@type": "Organization", name: "Cyber Legal Aid" },
    publisher: { "@type": "Organization", name: "LexOrbit Technologies" },
  };

  return (
    <div data-testid="blog-post-page" className="container-tight section">
      <Seo
        title={post.title}
        description={post.excerpt}
        canonical={`/blog/${post.slug}`}
        image={post.cover}
        type="article"
        schema={articleSchema}
      />
      <Link to="/blog" className="inline-flex items-center gap-1 text-sm text-ash-700 hover:text-navy-900"><ArrowLeft size={14} /> Back to blog</Link>
      <span className="mt-6 badge-navy inline-block">{post.category}</span>
      <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight text-navy-900">{post.title}</h1>
      <div className="mt-3 text-sm text-ash-500">{post.date} · {post.read_time}</div>

      <div className="mt-8 rounded-lg overflow-hidden bg-ash-100">
        <img src={post.cover} alt={post.title} className="w-full h-72 object-cover" />
      </div>

      <div className="prose prose-neutral max-w-none mt-8">
        {post.body.map((block, i) => block.h ? (
          <h2 key={i} className="mt-8 text-2xl font-bold text-navy-900">{block.h}</h2>
        ) : (
          <p key={i} className="mt-4 text-base text-navy-900 leading-relaxed">{block.p}</p>
        ))}
      </div>

      <div className="mt-12 card-clean p-6 bg-navy-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="font-bold text-navy-900">Affected by this exact issue?</div>
          <p className="text-sm text-ash-700 mt-1">Start your formal complaint in under 10 minutes.</p>
        </div>
        <div className="flex gap-3">
          <Link to="/report" className="btn-primary">Start Complaint <ArrowRight size={14} /></Link>
          <a href="https://wa.me/919812345678" target="_blank" rel="noopener noreferrer" className="btn-whatsapp"><WhatsappLogo size={16} weight="fill" /> WhatsApp</a>
        </div>
      </div>

      <div className="mt-16">
        <h3 className="text-xl font-bold text-navy-900">Continue reading</h3>
        <div className="mt-4 grid md:grid-cols-3 gap-5">
          {related.map((p) => (
            <Link key={p.slug} to={`/blog/${p.slug}`} className="card-clean overflow-hidden card-hover">
              <div className="aspect-[16/9] overflow-hidden bg-ash-100">
                <img src={p.cover} alt={p.title} className="h-full w-full object-cover" />
              </div>
              <div className="p-4">
                <span className="badge-navy">{p.category}</span>
                <div className="mt-2 text-sm font-bold text-navy-900 line-clamp-2">{p.title}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
