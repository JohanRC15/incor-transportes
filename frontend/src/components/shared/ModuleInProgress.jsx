import React from 'react';
import { Hammer } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/Card';

export function ModuleInProgress({ title, description = "Este módulo está actualmente en desarrollo y estará disponible en una futura versión." }) {
  return (
    <div className="flex items-center justify-center h-full min-h-[400px] w-full p-4">
      <Card className="w-full max-w-md text-center border-dashed border-2 border-gray-300 shadow-none bg-gray-50/50">
        <CardHeader>
          <div className="mx-auto bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mb-4">
            <Hammer className="w-8 h-8 text-primary" />
          </div>
          <CardTitle className="text-xl text-gray-800">{title}</CardTitle>
          <CardDescription className="text-base mt-2">
            {description}
          </CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
