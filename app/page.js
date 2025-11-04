'use client';

import { useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { GraduationCap, FileText, CheckCircle, Users } from 'lucide-react';

export default function HomePage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === 'authenticated') {
      if (session?.user?.role === 'Admin') {
        router.push('/admin/dashboard');
      } else {
        router.push('/dashboard');
      }
    }
  }, [status, session]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <div className="flex justify-center mb-6">
            <div className="w-20 h-20 bg-indigo-600 rounded-full flex items-center justify-center">
              <GraduationCap className="w-12 h-12 text-white" />
            </div>
          </div>
          <h1 className="text-5xl font-bold text-slate-900 mb-4">
            Faculty Submission Portal
          </h1>
          <p className="text-xl text-slate-600 mb-8 max-w-2xl mx-auto">
            A streamlined platform for faculty members to submit research papers and for admins to review and approve submissions efficiently.
          </p>
          <Button
            size="lg"
            onClick={() => router.push('/login')}
            className="text-lg px-8 py-6"
          >
            Get Started
          </Button>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto mt-20">
          <Card className="border-2 hover:border-indigo-300 transition-colors">
            <CardHeader>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                <FileText className="w-6 h-6 text-blue-600" />
              </div>
              <CardTitle>Easy Submissions</CardTitle>
              <CardDescription>
                Faculty members can easily submit their research papers with all required documents through a simple multi-step form.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-2 hover:border-indigo-300 transition-colors">
            <CardHeader>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <CardTitle>Admin Review</CardTitle>
              <CardDescription>
                Admins can review all submissions, view attached documents, and approve or reject submissions with detailed notes.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-2 hover:border-indigo-300 transition-colors">
            <CardHeader>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                <Users className="w-6 h-6 text-purple-600" />
              </div>
              <CardTitle>Role-Based Access</CardTitle>
              <CardDescription>
                Secure authentication with custom Faculty ID login and role-based access control for Faculty and Admin users.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        {/* Demo Info */}
        <Card className="max-w-3xl mx-auto mt-16 border-2 border-indigo-200 bg-indigo-50">
          <CardHeader>
            <CardTitle className="text-center">Demo Credentials</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <h3 className="font-semibold text-lg text-indigo-900">Faculty Access</h3>
                <div className="bg-white p-4 rounded-lg">
                  <p className="text-sm mb-1"><span className="font-medium">Faculty ID:</span> CLGG123</p>
                  <p className="text-sm mb-1"><span className="font-medium">Password:</span> password123</p>
                  <p className="text-xs text-muted-foreground mt-2">Access to submit papers and view your submissions</p>
                </div>
              </div>
              <div className="space-y-2">
                <h3 className="font-semibold text-lg text-indigo-900">Admin Access</h3>
                <div className="bg-white p-4 rounded-lg">
                  <p className="text-sm mb-1"><span className="font-medium">Faculty ID:</span> ADMIN001</p>
                  <p className="text-sm mb-1"><span className="font-medium">Password:</span> admin123</p>
                  <p className="text-xs text-muted-foreground mt-2">Access to review and manage all submissions</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
