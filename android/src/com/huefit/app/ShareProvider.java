package com.huefit.app;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.File;
import java.io.FileNotFoundException;

/**
 * Dà alle app scelte dall'utente (WhatsApp, Instagram…) l'accesso in sola lettura all'immagine dell'outfit da condividere.
 * Non è esportato: un'altra app può leggere solo l'indirizzo che riceve con la condivisione, e solo quell'unico file.
 */
public class ShareProvider extends ContentProvider {
    static final String AUTHORITY = "com.huefit.app.share";
    static final String NAME = "HueFit-outfit.jpg";
    static final Uri URI = Uri.parse("content://" + AUTHORITY + "/" + NAME);

    static File file(Context c) { return new File(c.getCacheDir(), NAME); }

    private static void check(Uri uri) throws FileNotFoundException {
        if (!("/" + NAME).equals(uri.getPath())) throw new FileNotFoundException();
    }

    @Override public boolean onCreate() { return true; }
    @Override public String getType(Uri uri) { return "image/jpeg"; }

    @Override
    public ParcelFileDescriptor openFile(Uri uri, String mode) throws FileNotFoundException {
        check(uri);
        return ParcelFileDescriptor.open(file(getContext()), ParcelFileDescriptor.MODE_READ_ONLY);
    }

    @Override
    public Cursor query(Uri uri, String[] projection, String selection, String[] args, String sort) {
        String[] cols = projection != null ? projection : new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE};
        MatrixCursor c = new MatrixCursor(cols, 1);
        Object[] row = new Object[cols.length];
        for (int i = 0; i < cols.length; i++) {
            if (OpenableColumns.DISPLAY_NAME.equals(cols[i])) row[i] = NAME;
            else if (OpenableColumns.SIZE.equals(cols[i])) row[i] = file(getContext()).length();
        }
        c.addRow(row);
        return c;
    }

    @Override public Uri insert(Uri uri, ContentValues v) { return null; }
    @Override public int delete(Uri uri, String s, String[] a) { return 0; }
    @Override public int update(Uri uri, ContentValues v, String s, String[] a) { return 0; }
}
