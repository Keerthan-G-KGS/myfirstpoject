'use client';

import { useContext } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Award, Brain, Code, Users, Bot } from 'lucide-react';
import { AppContext } from '@/context/AppContext';
import { Button } from '../ui/button';
import Link from 'next/link';

export default function ExperienceInputs() {
  const context = useContext(AppContext);

  if (!context) return null;

  const { data, setData, saveData } = context;

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { id, value } = e.target;
    setData((prev) => ({
      ...prev,
      [id]: e.target.type === 'number' ? parseFloat(value) || 0 : value,
    }));
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Test & Interview Input</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="flex flex-col space-y-2">
              <Label htmlFor="aptitudeScore" className="flex items-center mb-1">
                <Brain className="w-4 h-4 mr-1 text-green-500" /> Aptitude Test
                Score (%)
              </Label>
              <Input
                type="number"
                id="aptitudeScore"
                placeholder="e.g., 88"
                min="0"
                max="100"
                value={data.aptitudeScore || ''}
                onChange={handleInputChange}
                className="w-full"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Enter your score or take the test below.
              </p>
              <Button asChild variant="outline">
                  <Link href="/aptitude-test">
                    <Bot className="w-4 h-4 mr-2" />
                    Take Live Aptitude Test
                  </Link>
              </Button>
            </div>
            <div>
              <Label htmlFor="interviewRating" className="flex items-center mb-1">
                <Users className="w-4 h-4 mr-1 text-red-500" /> Mock Interview
                Rating (1-5)
              </Label>
              <Input
                type="number"
                id="interviewRating"
                placeholder="e.g., 4.0"
                step="0.1"
                min="1"
                max="5"
                value={data.interviewRating || ''}
                onChange={handleInputChange}
              />
              <p className="text-xs text-muted-foreground mt-1">
                From interview simulator or manual entry (1.0 to 5.0)
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Experience & Certifications</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="certifications" className="flex items-center mb-1">
                <Award className="w-4 h-4 mr-1 text-yellow-500" />{' '}
                Certifications & Internships
              </Label>
              <Textarea
                id="certifications"
                rows={5}
                placeholder="List key certifications, internships, and other relevant experience..."
                value={data.certifications}
                onChange={handleInputChange}
              />
            </div>
            <div>
              <Label htmlFor="projects" className="flex items-center mb-1">
                <Code className="w-4 h-4 mr-1 text-blue-500" /> Projects &
                Highlights
              </Label>
              <Textarea
                id="projects"
                rows={5}
                placeholder="Describe your major projects, including technologies used and your role..."
                value={data.projects}
                onChange={handleInputChange}
              />
            </div>
          </div>
        </CardContent>
      </Card>
       <div className="flex justify-end">
          <Button onClick={saveData} size="lg" className="shadow-lg">
            Save All Changes
          </Button>
        </div>
    </>
  );
}
