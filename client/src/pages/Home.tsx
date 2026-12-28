import { Link } from "wouter";
import { Mail, ArrowRight, MapPin } from "lucide-react";
import { Github, Linkedin } from "@/components/BrandIcons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getBlogPosts } from "@/lib/blog";
import { site } from "@/lib/site";
import { scrollToId } from "@/lib/scroll";
import BlogRow from "@/components/BlogRow";

export default function Home() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const body = `Name: ${formData.name}\nEmail: ${formData.email}\n\n${formData.message}`;
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(formData.subject)}&body=${encodeURIComponent(body)}`;
  };

  const skills = {
    frontend: ["Angular", "React", "TypeScript", "Material UI", "CSS", "Javascript"],
    backend: ["C#/.NET", "Python", "SQL", "REST APIs"],
    tools: ["Docker", "AWS", "Git", "CI/CD", "Kubernetes"],
  };

  const experience = [
    {
      title: "Engineer",
      company: "Xero",
      period: "2022 - Present",
      description:
        "Led decommission of Legacy API, improving system performance by 40%. Mentored junior engineers and implemented best practices for code quality.",
    },
    {
      title: "Software Engineer",
      company: "Bankwest",
      period: "2021 - 2022",
      description:
        "Built and deployed web and APIs in customer facing online banking system using .NET, Angular and AngularJS. Collaborated with design team to create responsive, user-friendly interfaces.",
    },
    {
      title: "Developer",
      company: "Student Edge",
      period: "2018 - 2021",
      description:
        "Developed new features and maintained the Student Edge Website. Focused on clean code practices and agile development methodologies.",
    },
  ];

  const { data: allBlogPosts = [] } = useQuery({
    queryKey: ["blog-posts"],
    queryFn: getBlogPosts,
  });

  const blogPosts = allBlogPosts.slice(0, 3);

  return (
    <>
      <main>
        <section id="home" className="hero">
          <div className="wrap">
            <h1 className="hero-name rise" style={{ "--i": 0 } as React.CSSProperties}>
              <span>Prayatna</span>
              <span>
                <em>Bhattarai</em>
              </span>
            </h1>

            <div className="meta">
              <div className="who rise" style={{ "--i": 2 } as React.CSSProperties}>
                <div className="avatar">
                  <img
                    src="/dp_avt.jpeg"
                    alt="Prayatna avatar"
                    width={371}
                    height={371}
                    data-testid="hero-avatar"
                  />
                </div>
                <div className="social">
                  <a
                    href={site.github}
                    aria-label="GitHub"
                    data-testid="link-github"
                  >
                    <Github aria-hidden="true" />
                  </a>
                  <a
                    href={site.linkedin}
                    aria-label="LinkedIn"
                    data-testid="link-linkedin"
                  >
                    <Linkedin aria-hidden="true" />
                  </a>
                </div>
              </div>

              <p className="tagline rise" style={{ "--i": 3 } as React.CSSProperties}>
                Full-Stack Software Engineer passionate about building scalable
                web applications and sharing knowledge through code.
              </p>

              <div className="cta rise" style={{ "--i": 4 } as React.CSSProperties}>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => scrollToId("about")}
                  data-testid="button-view-work"
                >
                  View My Work
                </button>
                <Button variant="outline" asChild data-testid="button-read-blog">
                  <Link href="/blog">Read My Blog</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        <section id="about" className="band">
          <div className="wrap">
            <div className="section-head">
              <h2 className="section-title">About Me</h2>
              <p>
                I'm a passionate software engineer with 8+ years of experience
                building web applications. I love solving complex problems and
                creating efficient, scalable solutions.
              </p>
            </div>

            <div className="about-grid">
              <div>
                <h3 className="block-title">Technical Skills</h3>

                <div className="skill-group">
                  <h4>Frontend</h4>
                  <ul className="skill-list">
                    {skills.frontend.map((name) => (
                      <li
                        key={name}
                        data-testid={`skill-${name.toLowerCase().replace(".", "-")}`}
                      >
                        {name}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="skill-group">
                  <h4>Backend</h4>
                  <ul className="skill-list">
                    {skills.backend.map((name) => (
                      <li
                        key={name}
                        data-testid={`skill-${name.toLowerCase().replace(".", "-")}`}
                      >
                        {name}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="skill-group">
                  <h4>Tools & DevOps</h4>
                  <ul className="skill-list">
                    {skills.tools.map((name) => (
                      <li
                        key={name}
                        data-testid={`skill-${name
                          .toLowerCase()
                          .replace("/", "-")
                          .replace(" ", "-")}`}
                      >
                        {name}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div>
                <h3 className="block-title">Experience</h3>
                <div className="jobs">
                  {experience.map((job, index) => (
                    <article className="job" key={index}>
                      <div className="job-top">
                        <h4 data-testid={`job-title-${index}`}>{job.title}</h4>
                        <span
                          className="job-period"
                          data-testid={`job-period-${index}`}
                        >
                          {job.period}
                        </span>
                      </div>
                      <p
                        className="job-company"
                        data-testid={`job-company-${index}`}
                      >
                        {job.company}
                      </p>
                      <p
                        className="job-copy"
                        data-testid={`job-description-${index}`}
                      >
                        {job.description}
                      </p>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="blog" className="band" aria-labelledby="blog-heading">
          <div className="wrap">
            <div className="section-head">
              <h2 className="section-title" id="blog-heading">
                Latest Blog Posts
              </h2>
              <p>
                I write about software development, technology trends, and
                lessons learned from building applications.
              </p>
            </div>

            <div className="post-list">
              {blogPosts.map((post) => (
                <BlogRow key={post.slug} post={post} />
              ))}
            </div>

            <div className="list-end">
              <Button
                asChild
                variant="outline"
                data-testid="button-view-all-posts"
              >
                <Link href="/blog">
                  View All Posts <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </div>
        </section>

        <section id="contact" className="band">
          <div className="wrap">
            <div className="section-head">
              <h2 className="section-title">Get In Touch</h2>
              <p>
                I'm always interested in new opportunities and interesting
                projects. Let's connect!
              </p>
            </div>

            <div className="contact-grid">
              <div className="contact-list">
                <div className="contact-row">
                  <Mail aria-hidden="true" />
                  <div>
                    <h3>Email</h3>
                    <a
                      href={`mailto:${site.email}`}
                      data-testid="contact-email"
                    >
                      {site.email}
                    </a>
                  </div>
                </div>

                <div className="contact-row">
                  <Linkedin aria-hidden="true" />
                  <div>
                    <h3>LinkedIn</h3>
                    <a href={site.linkedin} data-testid="contact-linkedin">
                      linkedin.com/in/prayatnabhattarai
                    </a>
                  </div>
                </div>

                <div className="contact-row">
                  <Github aria-hidden="true" />
                  <div>
                    <h3>GitHub</h3>
                    <a href={site.github} data-testid="contact-github">
                      github.com/prayatna
                    </a>
                  </div>
                </div>

                <div className="contact-row">
                  <MapPin aria-hidden="true" />
                  <div>
                    <h3>Location</h3>
                    <p data-testid="contact-location">Australia</p>
                  </div>
                </div>
              </div>

              <form
                className="form"
                onSubmit={handleSubmit}
                data-testid="contact-form"
              >
                <div className="field-block">
                  <Label htmlFor="name" className="field-label">
                    Name
                  </Label>
                  <Input
                    type="text"
                    id="name"
                    name="name"
                    required
                    autoComplete="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Your Name"
                    data-testid="input-name"
                  />
                </div>

                <div className="field-block">
                  <Label htmlFor="email" className="field-label">
                    Email
                  </Label>
                  <Input
                    type="email"
                    id="email"
                    name="email"
                    required
                    autoComplete="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="your.email@example.com"
                    data-testid="input-email"
                  />
                </div>

                <div className="field-block">
                  <Label htmlFor="subject" className="field-label">
                    Subject
                  </Label>
                  <Input
                    type="text"
                    id="subject"
                    name="subject"
                    required
                    value={formData.subject}
                    onChange={handleInputChange}
                    placeholder="What's this about?"
                    data-testid="input-subject"
                  />
                </div>

                <div className="field-block">
                  <Label htmlFor="message" className="field-label">
                    Message
                  </Label>
                  <Textarea
                    id="message"
                    name="message"
                    rows={6}
                    required
                    value={formData.message}
                    onChange={handleInputChange}
                    placeholder="Tell me about your project or just say hello!"
                    data-testid="textarea-message"
                  />
                </div>

                <Button
                  type="submit"
                  className="btn-block"
                  data-testid="button-send-message"
                >
                  Email me
                </Button>
              </form>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="wrap">
          <div className="footer-grid">
            <div>
              <h3 className="footer-name">Prayatna Bhattarai</h3>
              <p className="footer-blurb">
                Full-stack software engineer passionate about building scalable
                applications and sharing knowledge through code.
              </p>
              <div className="footer-social">
                <a
                  href={site.github}
                  aria-label="GitHub"
                  data-testid="footer-github"
                >
                  <Github aria-hidden="true" />
                </a>
                <a
                  href={site.linkedin}
                  aria-label="LinkedIn"
                  data-testid="footer-linkedin"
                >
                  <Linkedin aria-hidden="true" />
                </a>
                <a
                  href={`mailto:${site.email}`}
                  aria-label="Email"
                  data-testid="footer-email"
                >
                  <Mail aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="footer-col">
              <h4>Quick Links</h4>
              <ul>
                <li>
                  <a href="/#home" data-testid="footer-link-home">
                    Home
                  </a>
                </li>
                <li>
                  <a href="/#about" data-testid="footer-link-about">
                    About
                  </a>
                </li>
                <li>
                  <Link href="/blog" data-testid="footer-link-blog">
                    Blog
                  </Link>
                </li>
                <li>
                  <a href="/#contact" data-testid="footer-link-contact">
                    Contact
                  </a>
                </li>
              </ul>
            </div>

            <div className="footer-col">
              <h4>Recent Posts</h4>
              <ul>
                {blogPosts.slice(0, 3).map((post) => (
                  <li key={post.slug}>
                    <Link
                      href={`/blog/${post.slug}`}
                      data-testid={`footer-recent-post-${post.slug}`}
                    >
                      {post.title.length > 30
                        ? `${post.title.substring(0, 30)}...`
                        : post.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="footer-base">
            <p data-testid="footer-copyright">
              © {new Date().getFullYear()} {site.name}. All rights reserved.
            </p>
            <p data-testid="footer-tech-stack">
              Built with React, TypeScript, and Tailwind CSS
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
