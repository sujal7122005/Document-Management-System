import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { CategoryService } from '../../../core/services/category.service';
import { DocumentService } from '../../../core/services/document.service';
import { DocumentUploadComponent } from './document-upload.component';

describe('DocumentUploadComponent', () => {
  let fixture: ComponentFixture<DocumentUploadComponent>;
  let component: DocumentUploadComponent;
  let uploadSpy: jasmine.Spy;

  beforeEach(async () => {
    uploadSpy = jasmine.createSpy('upload');

    await TestBed.configureTestingModule({
      imports: [DocumentUploadComponent],
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: {
            currentUser: () => ({ id: 'u1', name: 'Sujal', email: 'sujal@example.com', role: 'user' }),
          },
        },
        {
          provide: CategoryService,
          useValue: {
            list: () =>
              of({
                success: true,
                data: [{ id: 'c1', name: 'Contracts', color: '#5B5BD6', isSystem: false }],
              }),
          },
        },
        {
          provide: DocumentService,
          useValue: { upload: uploadSpy },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DocumentUploadComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('requires file, document name (min 2), and category before submitting', () => {
    // Access protected members for test verification
    const cmp = component as unknown as {
      form: {
        valid: boolean;
        controls: {
          name: { setValue: (v: string) => void };
          categoryId: { setValue: (v: string) => void };
        };
      };
      onFileSelected: (f: File | null) => void;
      submit: () => void;
    };

    expect(cmp.form.valid).toBeFalse();
    cmp.submit();
    expect(uploadSpy).not.toHaveBeenCalled();

    const file = new File([new Uint8Array(10)], 'Vendor Agreement.pdf', {
      type: 'application/pdf',
    });
    cmp.onFileSelected(file);
    // Auto-prefills name from filename without extension
    cmp.form.controls.categoryId.setValue('c1');
    expect(cmp.form.valid).toBeTrue();
  });
});
