'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter, useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ArrowLeft, Download, FileText } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';

export default function ReviewSubmissionPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const params = useParams();
  const [submission, setSubmission] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [newStatus, setNewStatus] = useState('');
  const [adminNotes, setAdminNotes] = useState('');

  useEffect(() => {
    if (status === 'authenticated' && session?.user?.role === 'Admin') {
      fetchSubmission();
    } else if (status === 'authenticated') {
      router.push('/dashboard');
    }
  }, [status, session]);

  const fetchSubmission = async () => {
    try {
      const response = await fetch(`/api/submissions/${params.id}`);
      const data = await response.json();
      if (data.submission) {
        setSubmission(data.submission);
        setNewStatus(data.submission.status);
        setAdminNotes(data.submission.adminNotes || '');
      }
    } catch (error) {
      console.error('Error fetching submission:', error);
      toast.error('Failed to load submission');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    setUpdating(true);
    try {
      const response = await fetch(`/api/submissions/${params.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: newStatus,
          adminNotes,
        }),
      });

      if (!response.ok) {
        throw new Error('Update failed');
      }

      toast.success('Submission updated successfully');
      fetchSubmission();
    } catch (error) {
      console.error('Update error:', error);
      toast.error('Failed to update submission');
    } finally {
      setUpdating(false);
    }
  };

  const getStatusBadge = (status) => {
    const variants = {
      'Under Review': 'default',
      'Approved': 'success',
      'Rejected': 'destructive',
    };
    return <Badge variant={variants[status] || 'default'}>{status}</Badge>;
  };

  const fileLabels = {
    paperFrontPage: 'Paper Front Page',
    acceptanceEmail: 'Acceptance Email',
    plagiarismReport: 'Plagiarism Report',
    conferencePayment: 'Conference Payment Template',
    additionalDoc: 'Additional Document',
  };

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!submission) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">Submission not found</p>
          <Button onClick={() => router.push('/admin/dashboard')} className="mt-4">
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-8">
      <div className="container mx-auto px-4 max-w-6xl">
        <Button
          variant="ghost"
          onClick={() => router.push('/admin/dashboard')}
          className="mb-6 gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Submission Details */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-2xl mb-2">{submission.title}</CardTitle>
                    <div className="flex gap-2 items-center">
                      {getStatusBadge(submission.status)}
                      <span className="text-sm text-muted-foreground">
                        Submitted on {format(new Date(submission.createdAt), 'MMMM dd, yyyy')}
                      </span>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-sm font-semibold text-muted-foreground">Faculty Information</Label>
                  <div className="mt-2 space-y-1">
                    <p className="text-sm"><span className="font-medium">Name:</span> {submission.facultyName}</p>
                    <p className="text-sm"><span className="font-medium">Faculty ID:</span> {submission.facultyId}</p>
                    <p className="text-sm"><span className="font-medium">Email:</span> {submission.facultyId}@clgg.edu</p>
                  </div>
                </div>

                <Separator />

                <div>
                  <Label className="text-sm font-semibold text-muted-foreground">Paper Type</Label>
                  <p className="mt-2">{submission.paperType}</p>
                </div>

                <Separator />

                <div>
                  <Label className="text-sm font-semibold text-muted-foreground">Abstract</Label>
                  <p className="mt-2 text-sm leading-relaxed whitespace-pre-wrap">{submission.abstract}</p>
                </div>

                <Separator />

                <div>
                  <Label className="text-sm font-semibold text-muted-foreground">UPI / Bank Details</Label>
                  <p className="mt-2 font-mono text-sm bg-slate-100 p-3 rounded">{submission.upiBankDetail}</p>
                </div>
              </CardContent>
            </Card>

            {/* Uploaded Files */}
            <Card>
              <CardHeader>
                <CardTitle>Uploaded Documents</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(submission.files || {}).map(([key, url]) => (
                    <div key={key} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <FileText className="w-5 h-5 text-blue-600" />
                        <span className="text-sm font-medium">{fileLabels[key] || key}</span>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => window.open(url, '_blank')}
                        className="gap-2"
                      >
                        <Download className="w-4 h-4" />
                        View
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Admin Actions */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Review Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Update Status</Label>
                  <Select value={newStatus} onValueChange={setNewStatus}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Under Review">Under Review</SelectItem>
                      <SelectItem value="Approved">Approved</SelectItem>
                      <SelectItem value="Rejected">Rejected</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Admin Notes</Label>
                  <Textarea
                    placeholder="Add notes about this submission..."
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    rows={6}
                  />
                </div>

                <Button
                  onClick={handleUpdate}
                  disabled={updating}
                  className="w-full"
                >
                  {updating ? 'Updating...' : 'Update Submission'}
                </Button>
              </CardContent>
            </Card>

            {submission.adminNotes && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Previous Notes</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                    {submission.adminNotes}
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
