'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { ArrowLeft, Upload, CheckCircle, FileText } from 'lucide-react';
import { toast } from 'sonner';

const fileTypes = [
  { key: 'paperFrontPage', label: 'Paper Front Page' },
  { key: 'acceptanceEmail', label: 'Acceptance Email' },
  { key: 'plagiarismReport', label: 'Plagiarism Report' },
  { key: 'conferencePayment', label: 'Conference Payment Template' },
  { key: 'additionalDoc', label: 'Additional Document (Optional)' },
];

export default function NewSubmissionPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({});

  const [formData, setFormData] = useState({
    title: '',
    paperType: '',
    abstract: '',
    upiBankDetail: '',
  });

  const [files, setFiles] = useState({});

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSelectChange = (value) => {
    setFormData({ ...formData, paperType: value });
  };

  const handleFileUpload = async (fileType, file) => {
    if (!file) return;

    if (file.type !== 'application/pdf') {
      toast.error('Only PDF files are allowed');
      return;
    }

    const formDataToSend = new FormData();
    formDataToSend.append('file', file);
    formDataToSend.append('fileType', fileType);

    setUploadProgress({ ...uploadProgress, [fileType]: 0 });

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formDataToSend,
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      const data = await response.json();
      setFiles({ ...files, [fileType]: data.fileUrl });
      setUploadProgress({ ...uploadProgress, [fileType]: 100 });
      toast.success(`${fileTypes.find(f => f.key === fileType)?.label} uploaded successfully`);
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to upload file');
      setUploadProgress({ ...uploadProgress, [fileType]: 0 });
    }
  };

  const handleSubmit = async () => {
    setLoading(true);

    try {
      const response = await fetch('/api/submissions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          files,
        }),
      });

      if (!response.ok) {
        throw new Error('Submission failed');
      }

      toast.success('Submission created successfully!');
      router.push('/dashboard');
    } catch (error) {
      console.error('Submit error:', error);
      toast.error('Failed to create submission');
    } finally {
      setLoading(false);
    }
  };

  if (status === 'loading') {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        <Button
          variant="ghost"
          onClick={() => router.push('/dashboard')}
          className="mb-6 gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Button>

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">New Submission</CardTitle>
            <CardDescription>
              Step {step} of 2: {step === 1 ? 'Basic Information' : 'File Uploads'}
            </CardDescription>
            <Progress value={(step / 2) * 100} className="mt-4" />
          </CardHeader>
          <CardContent>
            {step === 1 && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="title">Paper Title *</Label>
                  <Input
                    id="title"
                    name="title"
                    placeholder="Enter paper title"
                    value={formData.title}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="paperType">Paper Type *</Label>
                  <Select value={formData.paperType} onValueChange={handleSelectChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select paper type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Conference">Conference Paper</SelectItem>
                      <SelectItem value="Journal">Journal Article</SelectItem>
                      <SelectItem value="Workshop">Workshop Paper</SelectItem>
                      <SelectItem value="Poster">Poster Presentation</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="abstract">Abstract *</Label>
                  <Textarea
                    id="abstract"
                    name="abstract"
                    placeholder="Enter paper abstract"
                    value={formData.abstract}
                    onChange={handleInputChange}
                    rows={6}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="upiBankDetail">UPI / Bank Detail *</Label>
                  <Input
                    id="upiBankDetail"
                    name="upiBankDetail"
                    placeholder="Enter UPI ID or Bank Account Details"
                    value={formData.upiBankDetail}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="flex justify-end">
                  <Button
                    onClick={() => setStep(2)}
                    disabled={!formData.title || !formData.paperType || !formData.abstract || !formData.upiBankDetail}
                  >
                    Next: Upload Files
                  </Button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6">
                <Alert>
                  <AlertDescription>
                    Please upload all required documents in PDF format. Each file must be a valid PDF.
                  </AlertDescription>
                </Alert>

                {fileTypes.map((fileType) => (
                  <div key={fileType.key} className="space-y-2">
                    <Label htmlFor={fileType.key}>
                      {fileType.label}
                      {!fileType.label.includes('Optional') && ' *'}
                    </Label>
                    <div className="flex items-center gap-4">
                      <Input
                        id={fileType.key}
                        type="file"
                        accept=".pdf"
                        onChange={(e) => handleFileUpload(fileType.key, e.target.files?.[0])}
                        disabled={uploadProgress[fileType.key] > 0 && uploadProgress[fileType.key] < 100}
                      />
                      {uploadProgress[fileType.key] === 100 && (
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      )}
                    </div>
                    {uploadProgress[fileType.key] > 0 && uploadProgress[fileType.key] < 100 && (
                      <Progress value={uploadProgress[fileType.key]} />
                    )}
                  </div>
                ))}

                <div className="flex justify-between pt-6">
                  <Button variant="outline" onClick={() => setStep(1)}>
                    Back
                  </Button>
                  <Button
                    onClick={handleSubmit}
                    disabled={loading || !files.paperFrontPage || !files.acceptanceEmail || !files.plagiarismReport || !files.conferencePayment}
                  >
                    {loading ? 'Submitting...' : 'Submit for Review'}
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
