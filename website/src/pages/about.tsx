import { Badge } from "@/components/ui/card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { withBase } from "@/lib/base";

export function AboutPage() {
  return (
    <div className="container max-w-3xl py-12">
      <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">About</h1>

      <Card className="mt-8">
        <CardHeader>
          <div className="flex flex-wrap items-center gap-2">
            <Badge>About the Author</Badge>
            <Badge variant="outline">Singapore</Badge>
          </div>
          <CardTitle className="text-2xl">Sean Wong</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 leading-relaxed text-foreground/90">
          <p>
            Sean Wong is an Enterprise Architect, AI-Native Full-Stack Developer, and ACTA-certified
            Technical Trainer based in Singapore. He works at the intersection of agentic AI engineering
            and cybersecurity operations, designing secure, AI-augmented systems for high-stakes
            environments. Through training in Singapore and regulated industries, he helps engineers and
            technical leaders move from experimental AI pilots to resilient production systems.
          </p>
          <p>
            He wrote the <strong>Probability Distributions Masterclass</strong> because the same gap he
            sees in AI engineering — bright practitioners who can call a library but cannot explain the
            math underneath — exists in probability too. A reader who finishes this course will not just
            be able to type <code className="rounded bg-muted px-1 font-mono text-sm">scipy.stats.poisson.rvs(3)</code>;
            they will be able to derive, defend, and debug the λ behind it.
          </p>
          <div className="flex flex-wrap gap-2 pt-2">
            <Button asChild variant="outline" size="sm">
              <a href={withBase("downloads/main-book.pdf")} download>Download the main book (PDF)</a>
            </Button>
            <Button asChild variant="outline" size="sm">
              <a href={withBase("downloads/companion-workbook.pdf")} download>Download the workbook (PDF)</a>
            </Button>
            <Button asChild variant="ghost" size="sm">
              <Link to="/books/main/about">Read the full author preface</Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="text-lg">About this site</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm leading-relaxed text-foreground/90">
          <p>
            This portal is the interactive half of the masterclass. Everything is served statically from
            the repository: the full text of both books, the eight-part engineering series, a 3-D Galton
            board laboratory built with React Three Fiber, and an uploadable community library persisted
            in your browser's IndexedDB.
          </p>
          <p>
            Every number in the books, tutorials, and the 3-D lab is generated from the same seeded code
            that ships in the <code className="rounded bg-muted px-1 font-mono text-sm">distkit/</code>{" "}
            folder — the sample data is simulated, the derivations are checked by 54 pinned tests, and the
            demo table you can produce locally matches the one printed in the books, digit for digit.
          </p>
          <p className="text-muted-foreground">
            Draft Edition — content is complete and open to reader feedback before the final pass.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
