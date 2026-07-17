#!/bin/sh
set -eu

mongo_uri="${MONGO_URI:-mongodb://mongo:27017/WikipediaAnalytics}"
dataset_id="${DATASET_ID:-sample}"
expected_documents="${EXPECTED_DOCUMENTS:-}"

marker_count="$(mongosh "$mongo_uri" --quiet --eval "db.setup_state.countDocuments({_id: 'active-dataset', dataset: '$dataset_id'})")"
if [ "$marker_count" = "1" ]; then
    echo "Dataset '$dataset_id' was already imported; skipping."
    exit 0
fi

set -- /dataset/revisions/*.json
if [ ! -f "$1" ]; then
    echo "No dataset JSON files found in /dataset/revisions" >&2
    exit 1
fi

# A missing marker means this is either the first import or a previously
# interrupted import. Start clean so the fast insert mode remains repeatable.
mongosh "$mongo_uri" --quiet --eval "db.revisions.drop()" >/dev/null

file_count=0
for file in "$@"; do
    echo "Importing $(basename "$file")"
    mongoimport \
        --uri "$mongo_uri" \
        --collection revisions \
        --file "$file" \
        --jsonArray
    file_count=$((file_count + 1))
done

document_count="$(mongosh "$mongo_uri" --quiet --eval 'db.revisions.countDocuments({})')"
if [ -n "$expected_documents" ] && [ "$document_count" != "$expected_documents" ]; then
    echo "Import validation failed: expected $expected_documents documents, found $document_count" >&2
    exit 1
fi
if [ "$document_count" = "0" ]; then
    echo "Import validation failed: no documents were imported" >&2
    exit 1
fi

mongosh "$mongo_uri" --quiet --eval "db.setup_state.updateOne({_id: 'active-dataset'}, {\$set: {dataset: '$dataset_id', completedAt: new Date(), files: $file_count, documents: $document_count}}, {upsert: true})"
echo "Dataset '$dataset_id' import complete: $file_count files, $document_count documents."
