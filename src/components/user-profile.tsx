
"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/auth-context";
import { useToast } from "@/hooks/use-toast";
import { doc, getDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "@/lib/firebase";
import { updateUserProfile } from "@/lib/music";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Edit3 } from "lucide-react";

export function UserProfile() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [userData, setUserData] = useState<{ name: string; email: string; photoURL?: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState("");

  useEffect(() => {
    if (user) {
      const fetchUserData = async () => {
        setLoading(true);
        const docRef = doc(db, "users-musicapp", user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data() as { name: string; email: string; photoURL?: string };
          setUserData(data);
          setName(data.name);
        }
        setLoading(false);
      };
      fetchUserData();
    }
  }, [user]);

  const getInitials = (name: string) => {
    if (!name) return "";
    const names = name.split(' ');
    const initials = names.map(n => n[0]).join('');
    return initials.toUpperCase();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleUpload = async () => {
    if (!selectedFile || !user) return;

    setIsUploading(true);
    try {
      const storageRef = ref(storage, `profile-pictures/${user.uid}`);
      await uploadBytes(storageRef, selectedFile);
      const photoURL = await getDownloadURL(storageRef);

      await updateUserProfile(user.uid, { photoURL });
      setUserData(prev => prev ? { ...prev, photoURL } : null);

      toast({
        title: "Success",
        description: "Profile picture updated successfully.",
      });
      setSelectedFile(null);
      setPreviewUrl(null);
    } catch (error) {
      console.error("Error uploading file:", error);
      toast({
        title: "Error",
        description: "Failed to upload profile picture.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };
  
  const handleNameSave = async () => {
    if (!user || !name.trim()) {
        toast({ title: "Error", description: "Name cannot be empty.", variant: "destructive" });
        return;
    };

    try {
        await updateUserProfile(user.uid, { name });
        setUserData(prev => prev ? { ...prev, name } : null);
        toast({ title: "Success", description: "Your name has been updated." });
        setIsEditing(false);
    } catch (error) {
        toast({ title: "Error", description: "Failed to update your name.", variant: "destructive" });
    }
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-4 w-48 mt-1" />
        </CardHeader>
        <CardContent className="flex items-center gap-6">
          <Skeleton className="h-24 w-24 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-4 w-56" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!user || !userData) {
    return <p>Could not load user data.</p>;
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
            <CardTitle>Your Information</CardTitle>
            <CardDescription>Details about your account.</CardDescription>
        </div>
        {!isEditing && (
            <Button variant="outline" size="icon" onClick={() => setIsEditing(true)}>
                <Edit3 className="h-4 w-4" />
                <span className="sr-only">Edit Profile</span>
            </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center gap-6">
          <Avatar className="h-24 w-24">
            <AvatarImage src={previewUrl || userData.photoURL} alt={userData.name} />
            <AvatarFallback>{getInitials(userData.name)}</AvatarFallback>
          </Avatar>
           {isEditing ? (
                <div className="flex-1 space-y-2">
                    <Label htmlFor="name">Name</Label>
                    <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
                </div>
            ) : (
                <div>
                    <h2 className="text-2xl font-semibold">{userData.name}</h2>
                    <p className="text-muted-foreground">{userData.email}</p>
                </div>
           )}
        </div>

        {!isEditing && (
            <div className="space-y-2">
                <Label htmlFor="picture">Change Profile Picture</Label>
                <Input id="picture" type="file" onChange={handleFileChange} accept="image/*" />
                <p className="text-sm text-muted-foreground">
                    Choose a new image to use as your profile picture.
                </p>
            </div>
        )}

        {selectedFile && !isEditing && (
            <Button onClick={handleUpload} disabled={isUploading}>
              {isUploading ? "Uploading..." : "Upload and Save"}
            </Button>
        )}
      </CardContent>
       {isEditing && (
        <CardFooter className="justify-end gap-2">
            <Button variant="ghost" onClick={() => { setIsEditing(false); setName(userData.name); }}>Cancel</Button>
            <Button onClick={handleNameSave}>Save Changes</Button>
        </CardFooter>
      )}
    </Card>
  );
}
