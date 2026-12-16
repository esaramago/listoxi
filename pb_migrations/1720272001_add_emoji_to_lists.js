migrate(
	(app) => {
		const collection = app.findCollectionByNameOrId('lists')

		collection.fields.add(
			new TextField({
				name: 'emoji',
				required: false
			})
		)

		return app.save(collection)
	},
	(app) => {
		const collection = app.findCollectionByNameOrId('lists')

		collection.fields.removeByName('emoji')

		return app.save(collection)
	}
)
