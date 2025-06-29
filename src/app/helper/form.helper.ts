export function objectToFormData(object: any): FormData {
  const formData = new FormData();
  Object.entries(object).forEach(([key, value]) => {
    if (value instanceof File) {
      formData.append(key, value);
    } else {
      formData.append(key, (value as any) ?? '');
    }
  });
  return formData;
}
